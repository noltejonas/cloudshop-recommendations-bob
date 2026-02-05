terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region                      = "us-east-1"
  access_key                  = "testing"
  secret_key                  = "testing"
  skip_credentials_validation = true
  skip_metadata_api_check     = true
  skip_requesting_account_id  = true
  
  # WICHTIG: Moto Endpoints (Port 5000)
  endpoints {
    s3             = "http://127.0.0.1:5000"
    secretsmanager = "http://127.0.0.1:5000"
    iam            = "http://127.0.0.1:5000"
  }
}

resource "aws_s3_bucket" "products" {
  bucket = "cloudshop-products"
}

resource "aws_secretsmanager_secret" "db_password" {
  name = "cloudshop/neon/password"
}

resource "aws_secretsmanager_secret_version" "db_password" {
  secret_id     = aws_secretsmanager_secret.db_password.id
  secret_string = "super-secret-password-123"
}