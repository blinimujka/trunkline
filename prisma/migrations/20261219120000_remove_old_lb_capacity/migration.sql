-- Old pound-based capacity fields replaced by max pallets / weight (kg) / volume (m3) and real loads
ALTER TABLE "Truck" DROP COLUMN "capacityUsedLb",
DROP COLUMN "capacityMaxLb";
