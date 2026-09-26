"""
Configuration Rules & Validation Engine.

This service validates vehicle configurations against dynamic rules stored in the database:
- Conflict detection (Feature-Feature, Trim-Feature, Package-Feature)
- Requirement detection (Prerequisites, dependencies, drivetrain/transmission needs)
- Trim restrictions (Unavailable options on base trims, exclusive high-end features)
- Real-time price calculation (Base + Standalone Options + Bundled Packages)
"""

from typing import List, Dict, Any, Tuple
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models.vehicle import Trim
from app.models.feature import Feature, Package
from app.models.rule import ConfigurationRule
from app.schemas.configuration import ConfigurationValidateResponse
from app.schemas.vehicle import TrimResponse
from app.schemas.feature import FeatureResponse, PackageResponse


class ConfigurationEngine:
    """Core domain service for validating and pricing vehicle configurations."""

    @staticmethod
    def validate_and_calculate(
        db: Session,
        trim_id: int,
        feature_ids: List[int],
        package_ids: List[int],
    ) -> ConfigurationValidateResponse:
        """
        Validates the configuration against all active database rules and calculates the total price.
        """
        # 1. Fetch Trim
        trim = db.query(Trim).filter(Trim.id == trim_id).first()
        if not trim:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Trim with ID {trim_id} not found",
            )

        # 2. Fetch Selected Features & Packages
        selected_features = (
            db.query(Feature).filter(Feature.id.in_(feature_ids)).all()
            if feature_ids
            else []
        )
        selected_packages = (
            db.query(Package).filter(Package.id.in_(package_ids)).all()
            if package_ids
            else []
        )

        selected_feature_ids = {f.id for f in selected_features}
        selected_package_ids = {p.id for p in selected_packages}

        # 3. Resolve bundled features from selected packages
        bundled_features_map: Dict[int, List[str]] = {}  # feature_id -> list of package names
        for pkg in selected_packages:
            for bf in pkg.features:
                if bf.id not in bundled_features_map:
                    bundled_features_map[bf.id] = []
                bundled_features_map[bf.id].append(pkg.name)

        bundled_feature_ids = set(bundled_features_map.keys())
        effective_feature_ids = selected_feature_ids.union(bundled_feature_ids)

        # Fetch full feature objects for bundled features if not already fetched
        missing_feature_ids = bundled_feature_ids - selected_feature_ids
        if missing_feature_ids:
            additional_features = (
                db.query(Feature).filter(Feature.id.in_(missing_feature_ids)).all()
            )
        else:
            additional_features = []

        all_effective_features = selected_features + additional_features
        effective_feature_names = [f.name for f in all_effective_features]

        # 4. Warnings (e.g. redundant standalone purchase of bundled items)
        warnings: List[str] = []
        for feat in selected_features:
            if feat.id in bundled_features_map:
                pkgs = ", ".join(bundled_features_map[feat.id])
                warnings.append(
                    f"Option '{feat.name}' is already included in {pkgs}. "
                    "Its standalone price is waived to prevent double-charging."
                )

        # 5. Fetch Active Database Rules
        rules = db.query(ConfigurationRule).filter(ConfigurationRule.is_active == True).all()

        conflicts: List[str] = []
        missing_requirements: List[str] = []

        # Track ONLY_ALLOWED_ON restrictions
        # (item_id -> list of allowed trim_ids, error_message)
        only_allowed_trims_feature: Dict[int, Tuple[List[int], str]] = {}
        only_allowed_trims_package: Dict[int, Tuple[List[int], str]] = {}

        for rule in rules:
            # A. CONFLICT RULES
            if rule.rule_type == "CONFLICT":
                # Scenario 1: Trim Property conflicts with Feature
                if rule.source_type == "TRIM_PROPERTY":
                    trim_prop_val = getattr(trim, rule.source_property or "", None)
                    if trim_prop_val and str(trim_prop_val).lower() == str(rule.source_value).lower():
                        if rule.target_type == "FEATURE" and rule.target_id in effective_feature_ids:
                            conflicts.append(rule.error_message)
                        elif rule.target_type == "PACKAGE" and rule.target_id in selected_package_ids:
                            conflicts.append(rule.error_message)

                # Scenario 2: Specific Trim conflicts with Feature / Package
                elif rule.source_type == "TRIM" and rule.source_id == trim.id:
                    if rule.target_type == "FEATURE" and rule.target_id in effective_feature_ids:
                        conflicts.append(rule.error_message)
                    elif rule.target_type == "PACKAGE" and rule.target_id in selected_package_ids:
                        conflicts.append(rule.error_message)

                # Scenario 3: Feature conflicts with another Feature
                elif rule.source_type == "FEATURE" and rule.source_id in effective_feature_ids:
                    if rule.target_type == "FEATURE" and rule.target_id in effective_feature_ids:
                        # Avoid reporting duplicate symmetric conflict if both rules exist
                        if rule.error_message not in conflicts:
                            conflicts.append(rule.error_message)

                # Scenario 4: Package conflicts with Feature or Package
                elif rule.source_type == "PACKAGE" and rule.source_id in selected_package_ids:
                    if rule.target_type == "FEATURE" and rule.target_id in effective_feature_ids:
                        conflicts.append(rule.error_message)
                    elif rule.target_type == "PACKAGE" and rule.target_id in selected_package_ids:
                        if rule.error_message not in conflicts:
                            conflicts.append(rule.error_message)

            # B. REQUIREMENT RULES (Prerequisites)
            elif rule.rule_type in ("REQUIRES", "PACKAGE_REQUIREMENT"):
                # Source is Package
                if rule.source_type == "PACKAGE" and rule.source_id in selected_package_ids:
                    if rule.target_type == "FEATURE":
                        if rule.target_id not in effective_feature_ids:
                            missing_requirements.append(rule.error_message)
                    elif rule.target_type == "TRIM":
                        if trim.id != rule.target_id:
                            missing_requirements.append(rule.error_message)
                    elif rule.target_type == "TRIM_PROPERTY":
                        trim_prop_val = getattr(trim, rule.target_property or "", None)
                        # Property can be satisfied either directly by Trim or by an enabled feature
                        property_satisfied = False
                        if trim_prop_val and str(trim_prop_val).lower() == str(rule.target_value).lower():
                            property_satisfied = True
                        else:
                            # Check if an effective feature provides this (e.g. AWD feature)
                            for ef in all_effective_features:
                                if str(rule.target_value).lower() in ef.name.lower() or (ef.code and str(rule.target_value).lower() in ef.code.lower()):
                                    property_satisfied = True
                                    break
                        if not property_satisfied:
                            missing_requirements.append(rule.error_message)

                # Source is Feature
                elif rule.source_type == "FEATURE" and rule.source_id in effective_feature_ids:
                    if rule.target_type == "FEATURE":
                        if rule.target_id not in effective_feature_ids:
                            missing_requirements.append(rule.error_message)
                    elif rule.target_type == "TRIM":
                        if trim.id != rule.target_id:
                            missing_requirements.append(rule.error_message)
                    elif rule.target_type == "TRIM_PROPERTY":
                        trim_prop_val = getattr(trim, rule.target_property or "", None)
                        property_satisfied = False
                        if trim_prop_val and str(trim_prop_val).lower() == str(rule.target_value).lower():
                            property_satisfied = True
                        else:
                            for ef in all_effective_features:
                                if str(rule.target_value).lower() in ef.name.lower():
                                    property_satisfied = True
                                    break
                        if not property_satisfied:
                            missing_requirements.append(rule.error_message)

            # C. TRIM RESTRICTION RULES
            elif rule.rule_type == "TRIM_RESTRICTION":
                # NOT_ALLOWED_ON
                if rule.condition_operator == "NOT_ALLOWED_ON":
                    if rule.target_id == trim.id:
                        if rule.source_type == "FEATURE" and rule.source_id in effective_feature_ids:
                            conflicts.append(rule.error_message)
                        elif rule.source_type == "PACKAGE" and rule.source_id in selected_package_ids:
                            conflicts.append(rule.error_message)

                # ONLY_ALLOWED_ON
                elif rule.condition_operator == "ONLY_ALLOWED_ON":
                    if rule.source_type == "FEATURE" and rule.source_id in effective_feature_ids:
                        if rule.source_id not in only_allowed_trims_feature:
                            only_allowed_trims_feature[rule.source_id] = ([], rule.error_message)
                        only_allowed_trims_feature[rule.source_id][0].append(rule.target_id)
                    elif rule.source_type == "PACKAGE" and rule.source_id in selected_package_ids:
                        if rule.source_id not in only_allowed_trims_package:
                            only_allowed_trims_package[rule.source_id] = ([], rule.error_message)
                        only_allowed_trims_package[rule.source_id][0].append(rule.target_id)

        # Check grouped ONLY_ALLOWED_ON restrictions
        for feat_id, (allowed_trims, err_msg) in only_allowed_trims_feature.items():
            if trim.id not in allowed_trims:
                conflicts.append(err_msg)

        for pkg_id, (allowed_trims, err_msg) in only_allowed_trims_package.items():
            if trim.id not in allowed_trims:
                conflicts.append(err_msg)

        # 6. Price Calculation
        base_price = float(trim.base_price)
        packages_price = float(sum(p.price for p in selected_packages))

        # Only charge for standalone features that are NOT already in selected packages
        options_price = float(
            sum(f.additional_price for f in selected_features if f.id not in bundled_feature_ids)
        )
        total_price = round(base_price + options_price + packages_price, 2)

        is_valid = len(conflicts) == 0 and len(missing_requirements) == 0
        status_str = "VALID" if is_valid else "INVALID"

        return ConfigurationValidateResponse(
            is_valid=is_valid,
            status=status_str,
            base_price=base_price,
            options_price=options_price,
            packages_price=packages_price,
            total_price=total_price,
            selected_trim=TrimResponse.model_validate(trim),
            selected_features=[FeatureResponse.model_validate(f) for f in selected_features],
            selected_packages=[PackageResponse.model_validate(p) for p in selected_packages],
            effective_features=effective_feature_names,
            conflicts=conflicts,
            missing_requirements=missing_requirements,
            warnings=warnings,
        )
