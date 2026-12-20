-- Third-party carriers: no insurance tracking (carriers are not our responsibility)
ALTER TABLE "Carrier" DROP COLUMN "insurancePolicy",
DROP COLUMN "insuranceExpiry";
