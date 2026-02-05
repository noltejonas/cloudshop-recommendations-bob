# CloudShop Security Rules

## CRITICAL: Data Handling

### Files Containing PII (Never Access These)
- data/seed/customers.json
- data/seed/users.json
- Any file with real customer data

### Secrets Management
- NEVER hardcode API keys, passwords, or tokens
- Always use environment variables
- Reference: process.env.VARIABLE_NAME
- For Terraform: Use AWS Secrets Manager or Azure Key Vault

### Code Generation Standards
- TypeScript: Use strict mode, avoid `any`
- Passwords: Only bcrypt/argon2 (min 12 rounds)
- SQL: Always use parameterized queries
- Authentication: Implement proper JWT validation
- HTTPS: Enforce for all sensitive endpoints

## GDPR Compliance Requirements

When handling user data:
1. Document purpose of data collection
2. Implement consent tracking
3. Add data retention policies
4. Enable user data export
5. Implement "Right to be Forgotten"
6. Add audit logging

## Terraform Best Practices
- Use random_password resource for secrets
- Enable encryption: `encrypted = true`
- Never output sensitive values without `sensitive = true`
- Use IAM roles, not access keyss