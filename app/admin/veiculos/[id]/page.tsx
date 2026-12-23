import { notFound, redirect } from 'next/navigation'
import { getAdminSession } from '@/lib/admin'
import { getVehicleById } from '@/lib/vehicles'
import { getVehiclePhotos } from '@/lib/vehicle-photos'
import { updateVehicle } from '@/app/admin/actions'
import { VehicleForm } from '@/components/admin/vehicle-form'

type Props = { params: Promise<{ id: string }> }

export default async function EditVehiclePage({ params }: Props) {
  if (!(await getAdminSession())) redirect('/admin')
  const id = Number((await params).id)
  if (!Number.isInteger(id)) notFound()
  const vehicle = await getVehicleById(id)
  if (!vehicle) notFound()
  const vehiclePhotos = await getVehiclePhotos(vehicle.slug)

  return (
    <>
      <h1 className="text-3xl font-bold">Editar veículo</h1>
      <VehicleForm action={updateVehicle.bind(null, vehicle.id)} vehicle={vehicle} vehiclePhotos={vehiclePhotos} />
    </>
  )
}
