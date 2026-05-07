-- CreateTable
CREATE TABLE "telegram_bot" (
    "id" UUID NOT NULL,
    "phone_number" TEXT NOT NULL,
    "chat_id" TEXT,

    CONSTRAINT "telegram_bot_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "telegram_bot_phone_number_key" ON "telegram_bot"("phone_number");
