export interface IOrganization {
  id: string;
  name: string;
  parentOrganizationId: string | null;
  level: number; // 1 or 2 for 2-level hierarchy
  createdAt: Date;
  updatedAt: Date;
}

