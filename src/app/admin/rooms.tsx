import { AdminResource } from '@/components/admin-resource';

export default function Page() {
  return (
    <AdminResource
      resource="rooms"
      title="Gestión de salas"
      subtitle="Define tipos de sala y distribución automática de asientos."
      createLabel="Agregar sala"
      icon="albums-outline"
      fields={[
        { key: 'cinemaId', label: 'ID del cine' },
        { key: 'name', label: 'Nombre de la sala' },
        { key: 'roomType', label: 'Tipo: TWO_D, THREE_D, VIP o XD' },
        { key: 'totalRows', label: 'Número de filas' },
        { key: 'seatsPerRow', label: 'Asientos por fila' },
      ]}
      defaults={{ roomType: 'TWO_D', totalRows: '7', seatsPerRow: '10' }}
      titleOf={(item) => `${item.name} · ${item.roomType} · ${item.cinema?.name ?? ''}`}
    />
  );
}
