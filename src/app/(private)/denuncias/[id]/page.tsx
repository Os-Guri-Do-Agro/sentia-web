import DetalheDenuncia from '../detalhe'
import { exigirAcessoCanalDenuncias } from '../guard'

export default async function DenunciaDetalhePage() {
  await exigirAcessoCanalDenuncias()
  return <DetalheDenuncia />
}
