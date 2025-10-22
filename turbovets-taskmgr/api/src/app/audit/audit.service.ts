import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from '../entities/audit-log.entity';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private auditLogRepository: Repository<AuditLog>
  ) {}

  async log(
    userId: string,
    action: string,
    resource: string,
    resourceId: string,
    organizationId: string,
    metadata?: Record<string, any>,
    ipAddress?: string,
    userAgent?: string
  ): Promise<AuditLog> {
    const log = this.auditLogRepository.create({
      userId,
      action,
      resource,
      resourceId,
      organizationId,
      metadata,
      ipAddress,
      userAgent,
    });

    const savedLog = await this.auditLogRepository.save(log);
    
    // Also log to console for development
    console.log(
      `[AUDIT] ${new Date().toISOString()} - User ${userId} performed ${action} on ${resource} ${resourceId} in org ${organizationId}`
    );
    
    return savedLog;
  }

  async getLogsForOrganization(
    organizationId: string,
    limit = 100
  ): Promise<AuditLog[]> {
    return this.auditLogRepository.find({
      where: { organizationId },
      relations: ['user'],
      order: { timestamp: 'DESC' },
      take: limit,
    });
  }

  async getLogsForUser(userId: string, limit = 100): Promise<AuditLog[]> {
    return this.auditLogRepository.find({
      where: { userId },
      order: { timestamp: 'DESC' },
      take: limit,
    });
  }
}

