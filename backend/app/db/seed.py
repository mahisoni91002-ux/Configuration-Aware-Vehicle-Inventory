"""
Database Seeding Script for Configuration-Aware Vehicle Inventory.

Populates realistic automotive data:
- Makes: Tata, Mahindra, Hyundai
- Models: Tata Nexon, Mahindra XUV700, Hyundai Creta
- Trims: Base, Mid, and Luxury/Performance trims
- Features & Bundled Packages
- Dynamic Compatibility & Constraint Rules (Conflicts, Prerequisites, Trim Restrictions)
- At least 15 physical Inventory Vehicles with realistic fictional VINs
- Prototype Users (Admin, Dealer, Customer)
"""

from datetime import datetime, timezone, timedelta
from app.db.session import engine, SessionLocal
from app.db.base import Base
import app.models  # noqa: F401
from app.models.vehicle import VehicleMake, VehicleModel, Trim
from app.models.feature import Feature, Package
from app.models.rule import ConfigurationRule
from app.models.configuration import Configuration
from app.models.inventory import InventoryVehicle
from app.models.user import User


def seed_database():
    """Initializes and seeds the database with realistic demo data."""
    # Ensure all tables exist
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        # Check if already seeded
        if db.query(VehicleMake).first():
            print("Database already contains data. Skipping re-seeding.")
            return

        print("Seeding database with demo data...")

        # -------------------------------------------------------------
        # 1. VEHICLE MAKES
        # -------------------------------------------------------------
        tata = VehicleMake(name="Tata")
        mahindra = VehicleMake(name="Mahindra")
        hyundai = VehicleMake(name="Hyundai")

        db.add_all([tata, mahindra, hyundai])
        db.flush()

        # -------------------------------------------------------------
        # 2. VEHICLE MODELS
        # -------------------------------------------------------------
        nexon = VehicleModel(
            make_id=tata.id,
            name="Tata Nexon",
            model_year=2024,
            body_type="Compact SUV",
            description="5-Star Safety rated compact SUV with dynamic styling and turbo engines.",
        )
        xuv700 = VehicleModel(
            make_id=mahindra.id,
            name="Mahindra XUV700",
            model_year=2024,
            body_type="Mid-Size SUV",
            description="Feature-loaded flagship SUV with powerful mHawk diesel & mStallion petrol engines.",
        )
        creta = VehicleModel(
            make_id=hyundai.id,
            name="Hyundai Creta",
            model_year=2024,
            body_type="Compact SUV",
            description="Segment-leading urban SUV with futuristic connected technology and refined ride.",
        )

        db.add_all([nexon, xuv700, creta])
        db.flush()

        # -------------------------------------------------------------
        # 3. TRIMS
        # -------------------------------------------------------------
        # Tata Nexon Trims
        nexon_smart = Trim(
            model_id=nexon.id,
            name="Nexon Smart (Base)",
            base_price=800000.0,
            engine="1.2L Turbo Petrol",
            transmission="Manual",
            drivetrain="FWD",
        )
        nexon_creative = Trim(
            model_id=nexon.id,
            name="Nexon Creative (Mid)",
            base_price=1100000.0,
            engine="1.2L Turbo Petrol",
            transmission="Manual",
            drivetrain="FWD",
        )
        nexon_fearless = Trim(
            model_id=nexon.id,
            name="Nexon Fearless Plus (Top)",
            base_price=1450000.0,
            engine="1.2L Turbo Petrol",
            transmission="DCT Automatic",
            drivetrain="FWD",
        )

        # Mahindra XUV700 Trims
        xuv_mx = Trim(
            model_id=xuv700.id,
            name="XUV700 MX (Base)",
            base_price=1400000.0,
            engine="2.0L Turbo Petrol",
            transmission="Manual",
            drivetrain="FWD",
        )
        xuv_ax5 = Trim(
            model_id=xuv700.id,
            name="XUV700 AX5 (Mid)",
            base_price=1750000.0,
            engine="2.2L mHawk Diesel",
            transmission="Manual",
            drivetrain="FWD",
        )
        xuv_ax7 = Trim(
            model_id=xuv700.id,
            name="XUV700 AX7 Luxury AWD (Top)",
            base_price=2400000.0,
            engine="2.2L mHawk Diesel",
            transmission="Automatic",
            drivetrain="AWD",
        )

        # Hyundai Creta Trims
        creta_e = Trim(
            model_id=creta.id,
            name="Creta E (Base)",
            base_price=1100000.0,
            engine="1.5L MPi Petrol",
            transmission="Manual",
            drivetrain="FWD",
        )
        creta_sx = Trim(
            model_id=creta.id,
            name="Creta SX (Mid)",
            base_price=1550000.0,
            engine="1.5L MPi Petrol",
            transmission="Manual",
            drivetrain="FWD",
        )
        creta_sx_o = Trim(
            model_id=creta.id,
            name="Creta SX (O) Turbo (Top)",
            base_price=2000000.0,
            engine="1.5L Turbo GDi",
            transmission="7-Speed DCT Automatic",
            drivetrain="FWD",
        )

        all_trims = [
            nexon_smart, nexon_creative, nexon_fearless,
            xuv_mx, xuv_ax5, xuv_ax7,
            creta_e, creta_sx, creta_sx_o,
        ]
        db.add_all(all_trims)
        db.flush()

        # -------------------------------------------------------------
        # 4. FEATURES & STANDALONE OPTIONS
        # -------------------------------------------------------------
        sunroof = Feature(
            code="FEAT_SUNROOF",
            name="Panoramic Sunroof",
            category="Exterior",
            description="Voice-assisted dual-pane panoramic glass sunroof with anti-pinch protection.",
            additional_price=55000.0,
        )
        leather_seats = Feature(
            code="FEAT_LEATHER_SEATS",
            name="Ventilated Leather Seats",
            category="Interior",
            description="Perforated Nappa leatherette seating with 3-speed cooling ventilation.",
            additional_price=40000.0,
        )
        adas = Feature(
            code="FEAT_ADAS",
            name="Adaptive Cruise Control & ADAS L2",
            category="Safety",
            description="Level 2 ADAS with Lane Keep Assist, Forward Collision Warning & Stop-and-Go.",
            additional_price=75000.0,
        )
        camera_360 = Feature(
            code="FEAT_360_CAM",
            name="360-Degree Surround View Camera",
            category="Technology",
            description="High-definition 3D perimeter surround camera with blind-spot view monitor.",
            additional_price=25000.0,
        )
        awd = Feature(
            code="FEAT_AWD",
            name="All-Wheel Drive (AWD) Hardware",
            category="Performance",
            description="Intelligent torque-on-demand electronic all-wheel drive differential.",
            additional_price=120000.0,
        )
        audio = Feature(
            code="FEAT_AUDIO",
            name="Bose / Harman 9-Speaker Audio",
            category="Interior",
            description="Concert-grade 9-speaker surround sound system with external DSP amplifier.",
            additional_price=35000.0,
        )
        tow_hitch = Feature(
            code="FEAT_TOW",
            name="Heavy Duty Towing Hitch",
            category="Exterior",
            description="Reinforced frame-mounted Class III towing hitch with electronic sway control.",
            additional_price=30000.0,
        )
        ambient_light = Feature(
            code="FEAT_AMBIENT_LIGHT",
            name="64-Color Ambient Mood Lighting",
            category="Interior",
            description="Customizable multi-zone LED cabin illumination synchronized with drive modes.",
            additional_price=12000.0,
        )
        wireless_charger = Feature(
            code="FEAT_WIRELESS_CHARGE",
            name="Wireless Phone Charger with Cooling",
            category="Technology",
            description="15W fast wireless charging pad with active cooling ventilation.",
            additional_price=15000.0,
        )

        all_features = [
            sunroof, leather_seats, adas, camera_360, awd,
            audio, tow_hitch, ambient_light, wireless_charger,
        ]
        db.add_all(all_features)
        db.flush()

        # -------------------------------------------------------------
        # 5. PACKAGES (Bundles of features)
        # -------------------------------------------------------------
        pkg_tech_luxury = Package(
            code="PKG_TECH_LUXURY",
            name="Tech Luxury Package",
            description="Complete luxury bundle combining Panoramic Sunroof, Harman/Bose Audio, and 360 Camera.",
            price=95000.0,  # Discounted bundle price (55k + 35k + 25k = 115k value)
            features=[sunroof, audio, camera_360],
        )
        pkg_adventure_tow = Package(
            code="PKG_ADVENTURE_TOW",
            name="Adventure Tow & Offroad Package",
            description="Rugged all-weather package with AWD Hardware and Heavy Duty Towing Hitch.",
            price=135000.0, # Discounted bundle price (120k + 30k = 150k value)
            features=[awd, tow_hitch],
        )
        pkg_executive_comfort = Package(
            code="PKG_EXEC_COMFORT",
            name="Executive Comfort Package",
            description="Premium interior enhancement with Ventilated Leather Seats, Ambient Lighting, and Wireless Charging.",
            price=60000.0,  # 40k + 12k + 15k = 67k value
            features=[leather_seats, ambient_light, wireless_charger],
        )

        db.add_all([pkg_tech_luxury, pkg_adventure_tow, pkg_executive_comfort])
        db.flush()

        # -------------------------------------------------------------
        # 6. CONFIGURATION RULES
        # -------------------------------------------------------------
        rules = [
            # Rule A: CONFLICT - Manual Transmission conflicts with Adaptive Cruise Control (ADAS L2)
            ConfigurationRule(
                name="Manual Transmission Incompatible with ADAS L2",
                description="Adaptive Cruise Control with Stop & Go requires an automatic transmission.",
                rule_type="CONFLICT",
                source_type="TRIM_PROPERTY",
                source_property="transmission",
                source_value="Manual",
                target_type="FEATURE",
                target_id=adas.id,
                condition_operator="CONFLICTS_WITH",
                error_message="Adaptive Cruise Control & ADAS L2 conflicts with Manual Transmission (requires Automatic/DCT).",
                is_active=True,
            ),
            # Rule B: REQUIREMENT - Heavy Duty Towing Hitch requires All-Wheel Drive
            ConfigurationRule(
                name="Towing Hitch Requires AWD",
                description="Heavy duty towing requires an All-Wheel Drive drivetrain for stability control.",
                rule_type="REQUIRES",
                source_type="FEATURE",
                source_id=tow_hitch.id,
                target_type="FEATURE",
                target_id=awd.id,
                target_property="drivetrain",
                target_value="AWD",
                condition_operator="REQUIRES",
                error_message="Heavy Duty Towing Hitch requires All-Wheel Drive (AWD) capability.",
                is_active=True,
            ),
            # Rule C: PACKAGE REQUIREMENT - Adventure Tow Package requires AWD Drivetrain
            ConfigurationRule(
                name="Adventure Tow Package Requires AWD Support",
                description="Adventure Tow & Offroad Package requires AWD capable trim or hardware.",
                rule_type="PACKAGE_REQUIREMENT",
                source_type="PACKAGE",
                source_id=pkg_adventure_tow.id,
                target_type="FEATURE",
                target_id=awd.id,
                condition_operator="REQUIRES",
                error_message="Adventure Tow & Offroad Package requires All-Wheel Drive (AWD) Hardware.",
                is_active=True,
            ),
            # Rule D: TRIM RESTRICTION - Panoramic Sunroof is NOT allowed on Base Trims
            ConfigurationRule(
                name="Sunroof Not Available on Nexon Smart Base",
                description="Base trim chassis does not support panoramic roof cutting.",
                rule_type="TRIM_RESTRICTION",
                source_type="FEATURE",
                source_id=sunroof.id,
                condition_operator="NOT_ALLOWED_ON",
                target_type="TRIM",
                target_id=nexon_smart.id,
                error_message="Panoramic Sunroof is not available on base trim 'Nexon Smart'. Please upgrade to Creative or Fearless Plus.",
                is_active=True,
            ),
            ConfigurationRule(
                name="Sunroof Not Available on XUV700 MX Base",
                description="MX base trim does not support panoramic sunroof.",
                rule_type="TRIM_RESTRICTION",
                source_type="FEATURE",
                source_id=sunroof.id,
                condition_operator="NOT_ALLOWED_ON",
                target_type="TRIM",
                target_id=xuv_mx.id,
                error_message="Panoramic Sunroof is not available on base trim 'XUV700 MX'. Please upgrade to AX5 or AX7 Luxury.",
                is_active=True,
            ),
            ConfigurationRule(
                name="Sunroof Not Available on Creta E Base",
                description="Creta E base trim does not support sunroof.",
                rule_type="TRIM_RESTRICTION",
                source_type="FEATURE",
                source_id=sunroof.id,
                condition_operator="NOT_ALLOWED_ON",
                target_type="TRIM",
                target_id=creta_e.id,
                error_message="Panoramic Sunroof is not available on base trim 'Creta E'. Please upgrade to SX or SX (O).",
                is_active=True,
            ),
            # Rule E: PACKAGE REQUIREMENT - Tech Luxury Package requires Mid or Top Trims (Not allowed on Base Trims)
            ConfigurationRule(
                name="Tech Luxury Package Excludes Nexon Base",
                description="Tech Luxury wiring harness is unsupported on base trims.",
                rule_type="TRIM_RESTRICTION",
                source_type="PACKAGE",
                source_id=pkg_tech_luxury.id,
                condition_operator="NOT_ALLOWED_ON",
                target_type="TRIM",
                target_id=nexon_smart.id,
                error_message="Tech Luxury Package requires at least a Mid or Top trim level.",
                is_active=True,
            ),
        ]
        db.add_all(rules)
        db.flush()

        # -------------------------------------------------------------
        # 7. VALID PRESET CONFIGURATIONS
        # -------------------------------------------------------------
        # Config 1: Nexon Fearless + Tech Luxury Package
        cfg_nexon_luxury = Configuration(
            trim_id=nexon_fearless.id,
            base_price=nexon_fearless.base_price,
            options_price=0.0,
            packages_price=pkg_tech_luxury.price,
            calculated_price=nexon_fearless.base_price + pkg_tech_luxury.price,
            configuration_status="VALID",
            packages=[pkg_tech_luxury],
        )

        # Config 2: Nexon Creative + Sunroof
        cfg_nexon_sunroof = Configuration(
            trim_id=nexon_creative.id,
            base_price=nexon_creative.base_price,
            options_price=sunroof.additional_price,
            packages_price=0.0,
            calculated_price=nexon_creative.base_price + sunroof.additional_price,
            configuration_status="VALID",
            features=[sunroof],
        )

        # Config 3: XUV700 AX7 + ADAS + Towing + AWD
        cfg_xuv_loaded = Configuration(
            trim_id=xuv_ax7.id,
            base_price=xuv_ax7.base_price,
            options_price=adas.additional_price,
            packages_price=pkg_adventure_tow.price,
            calculated_price=xuv_ax7.base_price + adas.additional_price + pkg_adventure_tow.price,
            configuration_status="VALID",
            features=[adas],
            packages=[pkg_adventure_tow],
        )

        # Config 4: XUV700 AX5 + Executive Comfort
        cfg_xuv_mid = Configuration(
            trim_id=xuv_ax5.id,
            base_price=xuv_ax5.base_price,
            options_price=0.0,
            packages_price=pkg_executive_comfort.price,
            calculated_price=xuv_ax5.base_price + pkg_executive_comfort.price,
            configuration_status="VALID",
            packages=[pkg_executive_comfort],
        )

        # Config 5: Creta SX(O) + Tech Luxury + Executive Comfort
        cfg_creta_top = Configuration(
            trim_id=creta_sx_o.id,
            base_price=creta_sx_o.base_price,
            options_price=adas.additional_price,
            packages_price=pkg_tech_luxury.price,
            calculated_price=creta_sx_o.base_price + adas.additional_price + pkg_tech_luxury.price,
            configuration_status="VALID",
            features=[adas],
            packages=[pkg_tech_luxury],
        )

        # Config 6: Creta SX + Sunroof + Ambient Lighting
        cfg_creta_mid = Configuration(
            trim_id=creta_sx.id,
            base_price=creta_sx.base_price,
            options_price=sunroof.additional_price + ambient_light.additional_price,
            packages_price=0.0,
            calculated_price=creta_sx.base_price + sunroof.additional_price + ambient_light.additional_price,
            configuration_status="VALID",
            features=[sunroof, ambient_light],
        )

        # Config 7: Base Clean Units (Smart, MX, E)
        cfg_nexon_base = Configuration(
            trim_id=nexon_smart.id,
            base_price=nexon_smart.base_price,
            options_price=0.0,
            packages_price=0.0,
            calculated_price=nexon_smart.base_price,
            configuration_status="VALID",
        )
        cfg_xuv_base = Configuration(
            trim_id=xuv_mx.id,
            base_price=xuv_mx.base_price,
            options_price=0.0,
            packages_price=0.0,
            calculated_price=xuv_mx.base_price,
            configuration_status="VALID",
        )
        cfg_creta_base = Configuration(
            trim_id=creta_e.id,
            base_price=creta_e.base_price,
            options_price=0.0,
            packages_price=0.0,
            calculated_price=creta_e.base_price,
            configuration_status="VALID",
        )

        all_configs = [
            cfg_nexon_luxury, cfg_nexon_sunroof, cfg_nexon_base,
            cfg_xuv_loaded, cfg_xuv_mid, cfg_xuv_base,
            cfg_creta_top, cfg_creta_mid, cfg_creta_base,
        ]
        db.add_all(all_configs)
        db.flush()

        # -------------------------------------------------------------
        # 8. PHYSICAL INVENTORY VEHICLES (16 units with realistic VINs)
        # -------------------------------------------------------------
        now = datetime.now(timezone.utc)
        inventory_items = [
            # Tata Nexon Units
            InventoryVehicle(
                vin="MAT624175P1000101",
                configuration_id=cfg_nexon_luxury.id,
                dealership_location="Mumbai South Dealership",
                stock_status="IN_STOCK",
                mileage=15,
                listed_price=cfg_nexon_luxury.calculated_price,
                exterior_color="Daytona Grey Dual Tone",
                date_added=now - timedelta(days=2),
            ),
            InventoryVehicle(
                vin="MAT624175P1000102",
                configuration_id=cfg_nexon_luxury.id,
                dealership_location="Delhi NCR Hub",
                stock_status="IN_STOCK",
                mileage=22,
                listed_price=cfg_nexon_luxury.calculated_price,
                exterior_color="Fearless Purple",
                date_added=now - timedelta(days=5),
            ),
            InventoryVehicle(
                vin="MAT624175P1000103",
                configuration_id=cfg_nexon_sunroof.id,
                dealership_location="Bengaluru Central Showroom",
                stock_status="RESERVED",
                mileage=8,
                listed_price=cfg_nexon_sunroof.calculated_price,
                exterior_color="Pure Grey",
                date_added=now - timedelta(days=1),
            ),
            InventoryVehicle(
                vin="MAT624175P1000104",
                configuration_id=cfg_nexon_sunroof.id,
                dealership_location="Pune Highway Outlet",
                stock_status="IN_STOCK",
                mileage=35,
                listed_price=cfg_nexon_sunroof.calculated_price,
                exterior_color="Flame Red",
                date_added=now - timedelta(days=8),
            ),
            InventoryVehicle(
                vin="MAT624175P1000105",
                configuration_id=cfg_nexon_base.id,
                dealership_location="Hyderabad Tech City",
                stock_status="IN_STOCK",
                mileage=5,
                listed_price=cfg_nexon_base.calculated_price,
                exterior_color="Pristine White",
                date_added=now - timedelta(days=12),
            ),
            InventoryVehicle(
                vin="MAT624175P1000106",
                configuration_id=cfg_nexon_base.id,
                dealership_location="Mumbai South Dealership",
                stock_status="SOLD",
                mileage=50,
                listed_price=cfg_nexon_base.calculated_price,
                exterior_color="Calgary White",
                date_added=now - timedelta(days=20),
            ),

            # Mahindra XUV700 Units
            InventoryVehicle(
                vin="MA1NA2AK6R1000201",
                configuration_id=cfg_xuv_loaded.id,
                dealership_location="Bengaluru Central Showroom",
                stock_status="IN_STOCK",
                mileage=18,
                listed_price=cfg_xuv_loaded.calculated_price,
                exterior_color="Midnight Black",
                date_added=now - timedelta(days=3),
            ),
            InventoryVehicle(
                vin="MA1NA2AK6R1000202",
                configuration_id=cfg_xuv_loaded.id,
                dealership_location="Delhi NCR Hub",
                stock_status="IN_TRANSIT",
                mileage=0,
                listed_price=cfg_xuv_loaded.calculated_price,
                exterior_color="Electric Blue",
                date_added=now - timedelta(hours=14),
            ),
            InventoryVehicle(
                vin="MA1NA2AK6R1000203",
                configuration_id=cfg_xuv_mid.id,
                dealership_location="Mumbai South Dealership",
                stock_status="IN_STOCK",
                mileage=42,
                listed_price=cfg_xuv_mid.calculated_price,
                exterior_color="Dazzling Silver",
                date_added=now - timedelta(days=6),
            ),
            InventoryVehicle(
                vin="MA1NA2AK6R1000204",
                configuration_id=cfg_xuv_mid.id,
                dealership_location="Pune Highway Outlet",
                stock_status="RESERVED",
                mileage=12,
                listed_price=cfg_xuv_mid.calculated_price,
                exterior_color="Everest White",
                date_added=now - timedelta(days=4),
            ),
            InventoryVehicle(
                vin="MA1NA2AK6R1000205",
                configuration_id=cfg_xuv_base.id,
                dealership_location="Hyderabad Tech City",
                stock_status="IN_STOCK",
                mileage=10,
                listed_price=cfg_xuv_base.calculated_price,
                exterior_color="Red Rage",
                date_added=now - timedelta(days=9),
            ),

            # Hyundai Creta Units
            InventoryVehicle(
                vin="MALC512AR10000301",
                configuration_id=cfg_creta_top.id,
                dealership_location="Delhi NCR Hub",
                stock_status="IN_STOCK",
                mileage=14,
                listed_price=cfg_creta_top.calculated_price,
                exterior_color="Ranger Khaki Dual Tone",
                date_added=now - timedelta(days=2),
            ),
            InventoryVehicle(
                vin="MALC512AR10000302",
                configuration_id=cfg_creta_top.id,
                dealership_location="Mumbai South Dealership",
                stock_status="IN_STOCK",
                mileage=20,
                listed_price=cfg_creta_top.calculated_price,
                exterior_color="Abyss Black",
                date_added=now - timedelta(days=7),
            ),
            InventoryVehicle(
                vin="MALC512AR10000303",
                configuration_id=cfg_creta_mid.id,
                dealership_location="Bengaluru Central Showroom",
                stock_status="IN_STOCK",
                mileage=25,
                listed_price=cfg_creta_mid.calculated_price,
                exterior_color="Titan Grey Matte",
                date_added=now - timedelta(days=11),
            ),
            InventoryVehicle(
                vin="MALC512AR10000304",
                configuration_id=cfg_creta_mid.id,
                dealership_location="Pune Highway Outlet",
                stock_status="IN_TRANSIT",
                mileage=0,
                listed_price=cfg_creta_mid.calculated_price,
                exterior_color="Atlas White",
                date_added=now - timedelta(hours=6),
            ),
            InventoryVehicle(
                vin="MALC512AR10000305",
                configuration_id=cfg_creta_base.id,
                dealership_location="Hyderabad Tech City",
                stock_status="IN_STOCK",
                mileage=9,
                listed_price=cfg_creta_base.calculated_price,
                exterior_color="Fiery Red",
                date_added=now - timedelta(days=14),
            ),
        ]
        db.add_all(inventory_items)
        db.flush()

        # -------------------------------------------------------------
        # 9. PROTOTYPE USERS
        # -------------------------------------------------------------
        # Simple hashed representation suitable for prototype
        demo_users = [
            User(
                name="Fleet Admin",
                email="admin@vehicleinventory.demo",
                password_hash="pbkdf2:sha256:admin123_hash_placeholder",
                role="ADMIN",
                is_active=True,
            ),
            User(
                name="Sales Consultant Dealer",
                email="dealer@vehicleinventory.demo",
                password_hash="pbkdf2:sha256:dealer123_hash_placeholder",
                role="DEALER",
                is_active=True,
            ),
            User(
                name="Prospective Customer",
                email="customer@vehicleinventory.demo",
                password_hash="pbkdf2:sha256:customer123_hash_placeholder",
                role="CUSTOMER",
                is_active=True,
            ),
        ]
        db.add_all(demo_users)
        db.commit()

        print(
            f"Successfully seeded database with:\n"
            f"- {len([tata, mahindra, hyundai])} Makes\n"
            f"- {len([nexon, xuv700, creta])} Models\n"
            f"- {len(all_trims)} Trims\n"
            f"- {len(all_features)} Features\n"
            f"- {len([pkg_tech_luxury, pkg_adventure_tow, pkg_executive_comfort])} Packages\n"
            f"- {len(rules)} Compatibility Rules\n"
            f"- {len(inventory_items)} Inventory Vehicles\n"
            f"- {len(demo_users)} Users"
        )

    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
