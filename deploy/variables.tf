variable "region" {
  description = "Region for the bucket and the API. Zurich keeps data in Switzerland."
  type        = string
  default     = "eu-central-2"
}

variable "domain_name" {
  description = "Public hostname of the site. Must match SITE_URL used at build time."
  type        = string
  default     = "security.rhosys.ch"
}

variable "hosted_zone_name" {
  description = "Route 53 zone that holds domain_name."
  type        = string
  default     = "rhosys.ch"
}

variable "site_prefix" {
  description = "S3 prefix the website is published under (aws-architect version)."
  type        = string
  default     = "v1"
}

variable "ses_region" {
  description = "Region of the verified SES identity used for acknowledgements."
  type        = string
  default     = "eu-central-1"
}

variable "ses_identity" {
  description = "Verified SES identity (domain) that sends the mails. Must already exist in ses_region."
  type        = string
  default     = "rhosys.ch"
}

variable "desk_email" {
  description = "Incident desk mailbox: receives the internal copy of every report."
  type        = string
  default     = "incident@rhosys.ch"
}

variable "mail_from" {
  description = "From header of acknowledgements."
  type        = string
  default     = "Rhosys Incident Desk <incident@rhosys.ch>"
}

variable "discord_webhook_url" {
  description = "Discord webhook for incident alerts. Comes from the DISCORD_WEBHOOK_URL GitHub secret (TF_VAR_discord_webhook_url); never commit it."
  type        = string
  sensitive   = true
  validation {
    condition     = can(regex("^https://(discord\\.com|discordapp\\.com)/api/webhooks/[0-9]+/[A-Za-z0-9_-]+$", var.discord_webhook_url))
    error_message = "discord_webhook_url must be a Discord webhook URL."
  }
}

variable "discord_role_id" {
  description = "Optional Discord role to mention on every new incident."
  type        = string
  default     = ""
}
