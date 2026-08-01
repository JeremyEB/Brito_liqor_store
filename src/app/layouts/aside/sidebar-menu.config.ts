import {
  ChartColumn,
  LayoutDashboard,
  PackagePlus,
  ReceiptText,
  Settings,
  Truck,
  UserRound,
  Users,
  Warehouse,
} from 'lucide-angular';

export type ApplicationRole = 'Administrador' | 'Supervisor' | 'Cajero';

const ALL_ROLES: ApplicationRole[] = [
  'Administrador',
  'Supervisor',
  'Cajero',
];

const MANAGEMENT_ROLES: ApplicationRole[] = [
  'Administrador',
  'Supervisor',
];

export const SIDEBAR_MENU = [
  {
    label: 'Dashboard',
    icon: LayoutDashboard,
    route: '/dashboard',
    roles: ALL_ROLES,
  },
  {
    label: 'Facturación',
    icon: ReceiptText,
    route: '/facturacion',
    roles: ALL_ROLES,
  },
  {
    label: 'Clientes',
    icon: Users,
    route: '/clientes',
    roles: ALL_ROLES,
  },
  {
    label: 'Empleados',
    icon: UserRound,
    route: '/empleados',
    roles: ['Administrador'] as ApplicationRole[],
  },
  {
    label: 'Inventario',
    icon: Warehouse,
    route: '/inventario',
    roles: MANAGEMENT_ROLES,
  },
  {
    label: 'Pedidos',
    icon: PackagePlus,
    route: '/pedidos',
    roles: MANAGEMENT_ROLES,
  },
  {
    label: 'Suplidores',
    icon: Truck,
    route: '/suplidores',
    roles: MANAGEMENT_ROLES,
  },
  {
    label: 'Reportes',
    icon: ChartColumn,
    route: '/reportes',
    roles: MANAGEMENT_ROLES,
  },
  {
    label: 'Configuración',
    icon: Settings,
    route: '/configuracion',
    roles: ['Administrador'] as ApplicationRole[],
  },
] as const;

export type SidebarMenuItem = (typeof SIDEBAR_MENU)[number];

export function getSidebarMenuForRole(
  employeeRole: string | null | undefined,
): SidebarMenuItem[] {
  const normalizedRole = employeeRole?.trim().toLocaleLowerCase('es');

  // Ocultar enlaces es únicamente una mejora de UX. El backend debe autorizar
  // cada endpoint y nunca confiar en la visibilidad del menú del frontend.
  return SIDEBAR_MENU.filter((item) =>
    item.roles.some(
      (role) => role.toLocaleLowerCase('es') === normalizedRole,
    ),
  );
}
