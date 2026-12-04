-- CreateTable: customer_addresses
CREATE TABLE "customer_addresses" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "label" VARCHAR(80) NOT NULL,
    "country" VARCHAR(100) NOT NULL,
    "city" VARCHAR(100) NOT NULL,
    "region" VARCHAR(100),
    "street" VARCHAR(255) NOT NULL,
    "instructions" VARCHAR(500),
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "customer_addresses_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "customer_addresses_userId_idx" ON "customer_addresses"("userId");

-- AddForeignKey
ALTER TABLE "customer_addresses" ADD CONSTRAINT "customer_addresses_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AlterTable: restaurants deliveryFee & estimatedDeliveryMinutes
ALTER TABLE "restaurants"
    ADD COLUMN "deliveryFee" DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    ADD COLUMN "estimatedDeliveryMinutes" INTEGER NOT NULL DEFAULT 30;

-- AddCheckConstraints
ALTER TABLE "restaurants"
    ADD CONSTRAINT "restaurants_deliveryFee_non_negative_chk" CHECK ("deliveryFee" >= 0),
    ADD CONSTRAINT "restaurants_estimatedDeliveryMinutes_positive_chk" CHECK ("estimatedDeliveryMinutes" > 0);
