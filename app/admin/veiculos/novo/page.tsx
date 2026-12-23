import { redirect } from 'next/navigation'
import { getEmployeeSession } from '@/lib/admin'
import { createVehicle } from '@/app/admin/actions'
import { VehicleForm } from '@/components/admin/vehicle-form'

export default async function NewVehiclePage() {
  if (!(await getEmployeeSession())) redirect('/admin')
  return (
    <>
      <h1 className="text-3xl font-bold">Adicionar veículo</h1>
      <VehicleForm action={createVehicle} />
    </>
  )
}
