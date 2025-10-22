export interface CreateOrganizationDto {
  name: string;
  parentOrganizationId?: string;
}

export interface UpdateOrganizationDto {
  name?: string;
}

export interface OrganizationResponseDto {
  id: string;
  name: string;
  parentOrganizationId: string | null;
  level: number;
  createdAt: Date;
  updatedAt: Date;
}

