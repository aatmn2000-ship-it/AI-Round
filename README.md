# AI Round

Enterprise hospital ward-rounds and live voice documentation platform.

Doctors start a ward round, move bed by bed, dictate naturally, review a structured clinical draft, approve each record, and finish with a bed-by-bed end-of-round plan. Audio can be processed locally (hospital / private STT) or online through a backend-controlled provider abstraction, according to tenant policy.

## Important compliance statement

**This software is not HIPAA certified.**

The architecture is designed to treat patient data as Protected Health Information and to support security, audit, identity, and privacy controls that healthcare organizations typically require. That is an engineering target, not a legal certification.

Do not represent this product as HIPAA compliant, SOC 2 certified, or ISO 27001 certified unless an independent assessment and the required organizational program have been completed.

## Status

Initial repository. Product plan is in [`docs/PRODUCT_PLAN.md`](docs/PRODUCT_PLAN.md).

Implementation will follow the plan's operating rules: inspect first, implement incrementally, never fabricate clinical data, never silently promote an AI draft to an official record, and never claim certification solely because controls exist.

## Repository owner

[aatmn2000-ship-it](https://github.com/aatmn2000-ship-it)
