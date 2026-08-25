-- CreateTable
CREATE TABLE "TrackStat" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "instanceId" TEXT NOT NULL,
    "trackId" TEXT NOT NULL,
    "likes" INTEGER NOT NULL DEFAULT 0,
    "dislikes" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "TrackStat_instanceId_fkey" FOREIGN KEY ("instanceId") REFERENCES "Instance" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "TrackStat_trackId_fkey" FOREIGN KEY ("trackId") REFERENCES "Track" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "VoteTrendPoint" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "instanceId" TEXT NOT NULL,
    "date" DATETIME NOT NULL,
    "likes" INTEGER NOT NULL,
    "dislikes" INTEGER NOT NULL,
    CONSTRAINT "VoteTrendPoint_instanceId_fkey" FOREIGN KEY ("instanceId") REFERENCES "Instance" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SessionVolumePoint" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "instanceId" TEXT NOT NULL,
    "date" DATETIME NOT NULL,
    "sessions" INTEGER NOT NULL,
    CONSTRAINT "SessionVolumePoint_instanceId_fkey" FOREIGN KEY ("instanceId") REFERENCES "Instance" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ConnectedCatalog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "instanceId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "trackCount" INTEGER NOT NULL,
    CONSTRAINT "ConnectedCatalog_instanceId_fkey" FOREIGN KEY ("instanceId") REFERENCES "Instance" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "TrackStat_instanceId_trackId_key" ON "TrackStat"("instanceId", "trackId");

-- CreateIndex
CREATE UNIQUE INDEX "VoteTrendPoint_instanceId_date_key" ON "VoteTrendPoint"("instanceId", "date");

-- CreateIndex
CREATE UNIQUE INDEX "SessionVolumePoint_instanceId_date_key" ON "SessionVolumePoint"("instanceId", "date");
