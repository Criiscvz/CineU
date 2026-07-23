import { AdminResource } from '@/components/admin-resource';

export default function Page() {
  return (
    <AdminResource
      resource="cinemas"
      title="Gestión de cines"
      subtitle="Organiza sucursales, direcciones y ciudad asociada."
      createLabel="Agregar cine"
      icon="business-outline"
      fields={[
        { key: 'name', label: 'Nombre' },
        { key: 'cityId', label: 'ID de ciudad' },
        { key: 'address', label: 'Dirección' },
      ]}
      titleOf={(item) => `${item.name} · ${item.city?.name ?? `Ciudad ${item.cityId}`}`}
    />
  );
}
