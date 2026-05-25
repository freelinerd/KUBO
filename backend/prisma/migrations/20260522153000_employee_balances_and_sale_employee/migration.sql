-- Employee benefit balances are operational amounts managed by admins.
-- Sales can reference an employee so subsidy and credit consumption remains auditable.
ALTER TABLE "Employee" ADD COLUMN "subsidyBalance" DECIMAL(14, 2) NOT NULL DEFAULT 0;
ALTER TABLE "Employee" ADD COLUMN "creditBalance" DECIMAL(14, 2) NOT NULL DEFAULT 0;
ALTER TABLE "Employee" DROP COLUMN "subsidyPercent";

ALTER TABLE "Sale" ADD COLUMN "employeeId" TEXT;
CREATE INDEX "Sale_employeeId_soldAt_idx" ON "Sale"("employeeId", "soldAt");
ALTER TABLE "Sale" ADD CONSTRAINT "Sale_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE SET NULL ON UPDATE CASCADE;
