import { notFound, redirect } from 'next/navigation'
import { getEmployeeSession } from '@/lib/admin'
import { getVehicleById } from '@/lib/vehicles'
import { updateVehicle } from '@/app/admin/actions'
import { VehicleForm } from '@/components/admin/vehicle-form'

type Props = { params: Promise<{ id: string }> }

export default async function EditVehiclePage({ params }: Props) {
  if (!(await getEmployeeSession())) redirect('/admin')
  const id = Number((await params).id)
  if (!Number.isInteger(id)) notFound()
  const vehicle = await getVehicleById(id)
  if (!vehicle) notFound()

  return (
    <>
      <h1 className="text-3xl font-bold">Editar veículo</h1>
      <VehicleForm action={updateVehicle.bind(null, vehicle.id)} vehicle={vehicle} />
    </>
  )
}
