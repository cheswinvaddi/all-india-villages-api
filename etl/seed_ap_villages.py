import os
import pandas as pd
from sqlalchemy import create_engine, text
from dotenv import load_dotenv

# Load DATABASE_URL from backend .env
load_dotenv(dotenv_path="../apps/api/.env")

DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    raise ValueError("DATABASE_URL not found in apps/api/.env")

engine = create_engine(DATABASE_URL)

# Dataset path
DATA_FILE = "data/Rdir_2011_28_ANDHRA_PRADESH.xls"


def run_etl():
    if not os.path.exists(DATA_FILE):
        print(f"❌ File not found: {DATA_FILE}")
        return

    print("📥 Loading dataset...")

    try:
        df = pd.read_excel(DATA_FILE, engine="xlrd")
    except:
        df = pd.read_excel(DATA_FILE)

    # Normalize column names
    df.columns = [str(c).strip().lower().replace(" ", "_") for c in df.columns]

    print("📊 Columns:", df.columns.tolist())

    # Map columns from census dataset
    df = df.rename(columns={
        "state_name": "state_name",
        "mdds_stc": "state_code",
        "district_name": "district_name",
        "mdds_dtc": "district_code",
        "area_name": "village_name",
        "mdds_plcn": "village_code"
    })

    # Clean data
    df = df.dropna(subset=["state_name", "district_name", "village_name"])
    df = df.drop_duplicates()

    # Limit rows for speed
    df = df.head(200)

    print(f"🚀 Processing {len(df)} rows...")

    with engine.begin() as conn:

        # Insert State
        conn.execute(text("""
            INSERT INTO "State" (id, code, name)
            VALUES (:id, :code, :name)
            ON CONFLICT (code) DO NOTHING
        """), {
            "id": "AP",
            "code": "AP",
            "name": "Andhra Pradesh"
        })

        # Insert Districts
        districts = df[["district_code", "district_name"]].drop_duplicates()

        for _, row in districts.iterrows():
            conn.execute(text("""
                INSERT INTO "District" (id, code, name, "stateCode")
                VALUES (:id, :code, :name, :stateCode)
                ON CONFLICT (code) DO NOTHING
            """), {
                "id": str(row["district_code"]),
                "code": str(row["district_code"]),
                "name": str(row["district_name"]),
                "stateCode": "AP"
            })

        # Insert Villages
        for _, row in df.iterrows():
            conn.execute(text("""
                INSERT INTO "Village" (id, code, name, "districtCode")
                VALUES (:id, :code, :name, :districtCode)
                ON CONFLICT (code) DO NOTHING
            """), {
                "id": str(row["village_code"]),
                "code": str(row["village_code"]),
                "name": str(row["village_name"]),
                "districtCode": str(row["district_code"])
            })

    print("✅ Data inserted successfully!")


if __name__ == "__main__":
    run_etl()