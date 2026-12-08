-- CreateTable
CREATE TABLE "NavigationMenu" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NavigationMenu_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NavigationMenuItem" (
    "id" TEXT NOT NULL,
    "menuId" TEXT NOT NULL,
    "parentId" TEXT,
    "label" TEXT NOT NULL,
    "actionType" TEXT NOT NULL DEFAULT 'LINK',
    "href" TEXT,
    "openInNewTab" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NavigationMenuItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteChromeConfig" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL DEFAULT 'default',
    "headerLogoId" TEXT,
    "headerLogoAlt" TEXT NOT NULL DEFAULT 'Weezard Logo',
    "headerMenuId" TEXT,
    "headerCtaLabel" TEXT NOT NULL,
    "headerCtaAction" TEXT NOT NULL DEFAULT 'CONSULTATION_MODAL',
    "headerCtaHref" TEXT,
    "footerCol1Title" TEXT NOT NULL,
    "footerCol1MenuId" TEXT,
    "footerCol2Title" TEXT NOT NULL,
    "footerCol2MenuId" TEXT,
    "footerLegalMenuId" TEXT,
    "footerProposalTitle" TEXT NOT NULL,
    "footerProposalPlaceholder" TEXT NOT NULL,
    "footerProposalButtonLabel" TEXT NOT NULL,
    "footerLetsTalkLabel" TEXT NOT NULL,
    "footerLetsTalkHref" TEXT NOT NULL,
    "footerContactTitle" TEXT NOT NULL,
    "footerAddress" TEXT NOT NULL,
    "footerAddressUrl" TEXT NOT NULL,
    "footerEmail" TEXT NOT NULL,
    "footerPhone" TEXT NOT NULL,
    "footerWhatsappUrl" TEXT,
    "footerSocialLinks" JSONB NOT NULL,
    "footerCopyright" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteChromeConfig_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "NavigationMenu_slug_key" ON "NavigationMenu"("slug");

-- CreateIndex
CREATE INDEX "NavigationMenuItem_menuId_parentId_sortOrder_idx" ON "NavigationMenuItem"("menuId", "parentId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "SiteChromeConfig_key_key" ON "SiteChromeConfig"("key");

-- AddForeignKey
ALTER TABLE "NavigationMenuItem" ADD CONSTRAINT "NavigationMenuItem_menuId_fkey" FOREIGN KEY ("menuId") REFERENCES "NavigationMenu"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NavigationMenuItem" ADD CONSTRAINT "NavigationMenuItem_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "NavigationMenuItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SiteChromeConfig" ADD CONSTRAINT "SiteChromeConfig_headerLogoId_fkey" FOREIGN KEY ("headerLogoId") REFERENCES "MediaAsset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SiteChromeConfig" ADD CONSTRAINT "SiteChromeConfig_headerMenuId_fkey" FOREIGN KEY ("headerMenuId") REFERENCES "NavigationMenu"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SiteChromeConfig" ADD CONSTRAINT "SiteChromeConfig_footerCol1MenuId_fkey" FOREIGN KEY ("footerCol1MenuId") REFERENCES "NavigationMenu"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SiteChromeConfig" ADD CONSTRAINT "SiteChromeConfig_footerCol2MenuId_fkey" FOREIGN KEY ("footerCol2MenuId") REFERENCES "NavigationMenu"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SiteChromeConfig" ADD CONSTRAINT "SiteChromeConfig_footerLegalMenuId_fkey" FOREIGN KEY ("footerLegalMenuId") REFERENCES "NavigationMenu"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
