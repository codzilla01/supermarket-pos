# FreshMart commercial deployment model

## Current product shape

FreshMart is currently documented and implemented as a separately installed POS instance backed by its own SQLite database. Its developer console and subscription lifecycle are installation-local; this is not a centrally operated multi-tenant SaaS control plane.

The current checkout path is cash-only. Annual renewal is recorded by an authorized operator using a payment reference; this repository does not establish recurring billing or automatic payment settlement. Do not advertise automatic online subscription billing unless that capability is implemented and verified separately.

## Suggested offer boundaries

- Sell a per-store annual software license for one installation.
- Quote installation, data import, staff training, and support as explicit services.
- Define what counts as a store, terminal, and permitted installation in the customer agreement.
- State supported hardware, operating system, backup responsibility, and support hours before taking payment.
- Treat multi-branch central management, cloud synchronization, online checkout, and centralized license enforcement as separate roadmap items unless validated in the shipped version.

## Before accepting a production customer

- Validate local fiscal/tax and receipt requirements for the customer's jurisdiction.
- Test barcode scanners, receipt printers, cash drawer, and all target terminals.
- Perform a full backup-and-restore drill using the customer's expected data volume.
- Confirm offline queue recovery and idempotent retry behavior under network interruption.
- Rotate all initial credentials and protect developer-console access.
- Document the customer's renewal date, payment reference, data export, and support contact.

This document describes the current repository model. It is not a guarantee of legal compliance, uninterrupted operation, or a centrally managed SaaS service.
