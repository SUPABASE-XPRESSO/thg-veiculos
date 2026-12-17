import { redirect } from 'next/navigation'
import { getAdminSession } from '@/lib/admin'
import { createVehicle } from '@/app/admin/actions'
import { VehicleForm } from '@/components/admin/vehicle-form'

export default async function NewVehiclePage() {
  if (!(await getAdminSession())) redirect('/admin')
  return (
    <>
      <h1 className="text-3xl font-bold">Adicionar veículo</h1>
      <VehicleForm action={createVehicle} />
    </>
  )
}
