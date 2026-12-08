terraform {
  required_version = ">= 1.9"

  # Same state bucket as the other Rhosys stacks.
  backend "s3" {
    bucket       = "rhosys-opentofu-300207323478-eu-central-1"
    key          = "cybersecurity-recovery-website/terraform.tfstate"
    region       = "eu-central-1"
    encrypt      = true
    use_lockfile = true
  }

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.6"
    }
    archive = {
      source  = "hashicorp/archive"
      version = "~> 2.6"
    }
  }
}

provider "aws" {
  region = var.region
  default_tags {
    tags = {
      Project   = "cybersecurity-recovery-website"
      ManagedBy = "opentofu"
    }
  }
}

# CloudFront certificates must live in us-east-1.
provider "aws" {
  alias  = "us_east_1"
  region = "us-east-1"
  default_tags {
    tags = {
      Project   = "cybersecurity-recovery-website"
      ManagedBy = "opentofu"
    }
  }
}
