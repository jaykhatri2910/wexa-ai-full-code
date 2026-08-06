import neo4j, { Driver, Session } from "neo4j-driver";
import dotenv from "dotenv";

import path from "path";
dotenv.config({ path: path.join(__dirname, "../../../.env") });
if (!process.env.COGNODB_URI) {
  dotenv.config({ path: path.join(process.cwd(), "../.env") });
}
if (!process.env.COGNODB_URI) {
  dotenv.config({ path: path.join(process.cwd(), ".env") });
}

let driver: Driver | null = null;

export function getDriver(): Driver {
  if (!driver) {
    const uri = process.env.COGNODB_URI;
    const username = process.env.COGNODB_USERNAME;
    const password = process.env.COGNODB_PASSWORD;

    if (!uri || !username || !password) {
      throw new Error(
        "Missing CognoDB connection credentials. Please set COGNODB_URI, COGNODB_USERNAME, COGNODB_PASSWORD in your .env file.",
      );
    }

    driver = neo4j.driver(uri, neo4j.auth.basic(username, password), {
      maxConnectionPoolSize: 50,
      connectionAcquisitionTimeout: 10000,
    });

    console.log("✅ Neo4j driver initialized");
  }

  return driver;
}

export function getSession(): Session {
  return getDriver().session({ defaultAccessMode: neo4j.session.READ });
}

export function getWriteSession(): Session {
  return getDriver().session({ defaultAccessMode: neo4j.session.WRITE });
}

export async function verifyConnectivity(): Promise<void> {
  const d = getDriver();
  await d.verifyConnectivity();
  console.log("✅ CognoDB connection verified");
}

export async function closeDriver(): Promise<void> {
  if (driver) {
    await driver.close();
    driver = null;
    console.log("🔌 Neo4j driver closed");
  }
}
