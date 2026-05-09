import Image from 'next/image'
import { colors } from '@/app/colors'

export default function EmBrevePlaceholder() {
  return (
    <div className="flex min-h-full w-full flex-col items-center justify-center bg-white px-6 py-16">
      <div className="flex max-w-md flex-col items-center text-center">
        <div
          className="mb-6 flex  items-center justify-center overflow-hidden rounded-full"
          style={{ backgroundColor: '#f3f4f6' }}
        >
          <Image
            src="/betaProfileMan2.png"
            alt=""
            width={72}
            height={72}
            className="object-contain"
          />
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-[26px]" style={{ color: colors.black }}>
          Em breve!
        </h1>
        <p className="mt-2 text-[15px] sm:text-base" style={{ color: colors.grayText }}>
          Estamos trabalhando nisso.
        </p>
      </div>
    </div>
  )
}
