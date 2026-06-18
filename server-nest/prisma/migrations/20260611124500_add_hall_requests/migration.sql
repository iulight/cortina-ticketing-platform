CREATE TABLE "HallRequest" (
    "id" TEXT NOT NULL,
    "theaterId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "details" TEXT,
    "status" TEXT NOT NULL DEFAULT 'open',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HallRequest_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "HallRequestMessage" (
    "id" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "sender" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HallRequestMessage_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "HallRequest" ADD CONSTRAINT "HallRequest_theaterId_fkey" FOREIGN KEY ("theaterId") REFERENCES "Theater"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "HallRequestMessage" ADD CONSTRAINT "HallRequestMessage_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "HallRequest"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
