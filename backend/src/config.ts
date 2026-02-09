// VULNERABLE BY DESIGN - Cybersecurity Training Lab
// DO NOT deploy in production

// Hardcoded secrets - VULNERABILITY: Exposed credentials
export const config = {
  port: 4000,
  mongoURI: "mongodb+srv://developeregyakofi_db_user:mc0Jt4Mekrhg9E6d@cluster0.kmuy7dq.mongodb.net/?appName=Cluster0",
  jwtSecret: "super_secret_key_123", // VULN: Hardcoded weak secret
  jwtExpiry: "365d", // VULN: Extremely long-lived tokens
  adminApiKey: "admin-api-key-12345", // VULN: Hardcoded API key
  debugMode: true, // VULN: Debug mode in production
  uploadDir: "./uploads",
  defaultAdminPassword: "admin123", // VULN: Hardcoded default password
  dbBackupPassword: "backup2024", // VULN: Hardcoded credential
  internalServiceToken: "internal-svc-token-xyz", // VULN: Hardcoded service token
};
