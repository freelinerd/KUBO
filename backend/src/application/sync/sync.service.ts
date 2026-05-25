import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaService } from '../../infrastructure/database/prisma.service';
import { PushSyncEventDto, RegisterPosDeviceDto } from './dto/sync.dto';

@Injectable()
export class SyncService {
  constructor(private readonly prisma: PrismaService) {}

  registerDevice(dto: RegisterPosDeviceDto) {
    return this.prisma.posDevice.upsert({
      where: {
        branchId_deviceCode: {
          branchId: dto.branchId,
          deviceCode: dto.deviceCode,
        },
      },
      update: {
        displayName: dto.displayName,
        platform: dto.platform,
        status: 'ACTIVE',
        lastSeenAt: new Date(),
      },
      create: {
        branchId: dto.branchId,
        deviceCode: dto.deviceCode,
        displayName: dto.displayName,
        platform: dto.platform,
        lastSeenAt: new Date(),
      },
    });
  }

  pushEvent(dto: PushSyncEventDto) {
    return this.prisma.syncOutbox.create({
      data: {
        posDeviceId: dto.posDeviceId,
        entityName: dto.entityName,
        entityId: dto.entityId,
        operation: dto.operation,
        payload: dto.payload as Prisma.InputJsonObject,
      },
    });
  }

  async pullChanges(posDeviceId: string, since?: string) {
    const changedSince = since ? new Date(since) : new Date(0);
    const [products, categories, customers, suppliers] = await Promise.all([
      this.prisma.product.findMany({ where: { updatedAt: { gt: changedSince } } }),
      this.prisma.category.findMany({ where: { updatedAt: { gt: changedSince } } }),
      this.prisma.customer.findMany({ where: { updatedAt: { gt: changedSince } } }),
      this.prisma.supplier.findMany({ where: { updatedAt: { gt: changedSince } } }),
    ]);

    const serverTime = new Date();

    await this.prisma.syncCheckpoint.upsert({
      where: {
        posDeviceId_entityName: {
          posDeviceId,
          entityName: 'catalog-parties',
        },
      },
      update: {
        lastSyncedAt: serverTime,
        cursor: serverTime.toISOString(),
      },
      create: {
        posDeviceId,
        entityName: 'catalog-parties',
        lastSyncedAt: serverTime,
        cursor: serverTime.toISOString(),
      },
    });

    return {
      serverTime: serverTime.toISOString(),
      products,
      categories,
      customers,
      suppliers,
    };
  }
}
