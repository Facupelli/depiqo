CREATE TABLE "v2_payment_registrations" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "rental_id" TEXT NOT NULL,
    "amount" DECIMAL(17,2) NOT NULL,
    "currency" TEXT NOT NULL,
    "received_on" DATE NOT NULL,
    "note" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by_tenant_user_id" TEXT NOT NULL,
    "voided_at" TIMESTAMPTZ(3),
    "voided_by_tenant_user_id" TEXT,
    "void_reason" TEXT,

    CONSTRAINT "v2_payment_registrations_pkey" PRIMARY KEY ("tenant_id", "id"),
    CONSTRAINT "v2_payment_registrations_amount_check" CHECK ("amount" > 0 AND "amount" <> 'NaN'::numeric),
    CONSTRAINT "v2_payment_registrations_currency_check" CHECK ("currency" ~ '^[A-Z]{3}$'),
    CONSTRAINT "v2_payment_registrations_void_metadata_check" CHECK (
        ("voided_at" IS NULL AND "voided_by_tenant_user_id" IS NULL AND "void_reason" IS NULL)
        OR ("voided_at" IS NOT NULL AND "voided_by_tenant_user_id" IS NOT NULL AND "void_reason" IS NOT NULL)
    ),
    CONSTRAINT "v2_payment_registrations_rental_id_tenant_id_fkey"
        FOREIGN KEY ("rental_id", "tenant_id") REFERENCES "v2_rentals"("id", "tenant_id") ON DELETE RESTRICT ON UPDATE RESTRICT
);

CREATE INDEX "v2_payment_registrations_rental_received_on_idx"
    ON "v2_payment_registrations"("tenant_id", "rental_id", "received_on", "created_at");
