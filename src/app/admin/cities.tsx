import { AdminResource } from '@/components/admin-resource';

export default function Page() {
  return (
    <AdminResource
      resource="cities"
      title="Gestión de ciudades"
      subtitle="Administra las ciudades donde CineU tiene cobertura."
      createLabel="Agregar ciudad"
      icon="location-outline"
      fields={[{ key: 'name', label: 'Nombre de la ciudad' }]}
      titleOf={(item) => item.name}
    />
  );
}
