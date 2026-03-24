import Link from 'next/link'
import { colors } from './colors'
import { Trees } from 'lucide-react'
 
export default function NotFound() {
  return (
    <div className='h-screen flex items-center justify-center' style={{backgroundColor: colors.white}}>
        <div className="flex items-center justify-center flex-col gap-2 text-center max-w-sm">
        <Trees size={56} color={colors.gray} />
      <h2 className='font-bold text-2xl' style={{color: colors.black}}>Página não encontrada</h2>
      <p style={{ color: colors.black }}>Ocorreu um erro inesperado e de momento não conseguimos exibir a informação requisitada, você pode retornar à página inicial.</p>
      <Link className='font-bold' href="/home" style={{ color: colors.blue }}>retornar à página inicial.</Link>            
        </div>

    </div>
  )
}