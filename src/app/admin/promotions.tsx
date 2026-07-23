import { AdminResource } from '@/components/admin-resource';

export default function Page() {
  return (
    <AdminResource
      resource="promotions"
      title="Gestión de promociones"
      subtitle="Publica campañas, beneficios y promociones activas."
      createLabel="Agregar promoción"
      icon="pricetag-outline"
      fields={[
        { key: 'title', label: 'Título' },
        { key: 'description', label: 'Descripción' },
        { key: 'imageUrl', label: 'URL de imagen' },
        { key: 'active', label: 'Activa: true o false' },
        { key: 'startDate', label: 'Inicio (YYYY-MM-DD)' },
        { key: 'endDate', label: 'Fin (YYYY-MM-DD)' },
      ]}
      defaults={{ active: 'true', startDate: new Date().toISOString().slice(0, 10) }}
      titleOf={(item) => `${item.title} · ${item.active ? 'Activa' : 'Inactiva'}`}
    />
  );
}
