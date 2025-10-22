import { Controller, Get, UseGuards, Query } from '@nestjs/common';
import { AuditService } from './audit.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '@turbovets-taskmgr/auth';
import { Roles } from '@turbovets-taskmgr/auth';
import { CurrentUser } from '@turbovets-taskmgr/auth';
import { UserRole } from '@turbovets-taskmgr/data';

@Controller('audit-log')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  @Roles(UserRole.OWNER, UserRole.ADMIN)
  async getAuditLogs(
    @CurrentUser() user: any,
    @Query('limit') limit?: number
  ) {
    return this.auditService.getLogsForOrganization(
      user.organizationId,
      limit ? parseInt(limit as any, 10) : 100
    );
  }

  @Get('my-logs')
  async getMyLogs(@CurrentUser() user: any, @Query('limit') limit?: number) {
    return this.auditService.getLogsForUser(
      user.id,
      limit ? parseInt(limit as any, 10) : 100
    );
  }
}

