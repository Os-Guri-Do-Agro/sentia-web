import { colors } from '@/app/colors'

const ITEMS = [
  {
    ano: '2026',
    titulo: 'CEO e Founder da Sentia',
    descricao:
      'Fundou a Sentia com o propósito de servir empresas com dados e insights de compliance e financeiros traduzidos em R$ para uma estratégia de negócio eficiente, resolvendo dores sentidas nas empresas anteriores. Hoje a Sentia é dirigida conjuntamente com os sócios Emilio Machado e Nicolas Castela.',
    logoSrc: '/blog/joel-trajetoria/sentia.png',
    logoAlt: 'Sentia',
  },
  {
    ano: '2026',
    titulo: 'Startup advisor na Orbiteer',
    descricao:
      'Advisor para a Orbiteer, uma Spacetech do Reino Unido com foco B2B de ligar empresas e candidatos para vagas técnicas e especializadas dentro da industria espacial europeia.',
    logoSrc: '/blog/joel-trajetoria/orbiteer.png',
    logoAlt: 'Orbiteer',
  },
  {
    ano: '2025',
    titulo: 'Head de Produto LATAM na Travelier',
    descricao:
      'Head de Produto responsável pela seção LATAM (Brasil e Argentina) na Travelier, uma empresa de viagens israelense com escopo de atuação internacional.',
    logoSrc: '/blog/joel-trajetoria/travelier.png',
    logoAlt: 'Travelier',
  },
  {
    ano: '2024',
    titulo: 'Head de Produto na Livance',
    descricao:
      'Head de Produto na Livance, uma empresa que funciona como Space as a Service (SaaS) servindo profissionais clínicos nas regiões de São Paulo e Rio de Janeiro.',
    logoSrc: '/blog/joel-trajetoria/livance.png',
    logoAlt: 'Livance',
  },
  {
    ano: '2022',
    titulo: 'GPM na Glic',
    descricao:
      'Group Product Manager (GPM) na Glic, monitoramento remoto de pacientes ajudando a dirigir a estratégia de negócio transformando o produto na maior base de dados de DM1 no Brasil.',
    logoSrc: '/blog/joel-trajetoria/glic.png',
    logoAlt: 'Glic',
  },
  {
    ano: '2022',
    titulo: 'Head de Produto na Afya',
    descricao:
      'Head de Produto na Afya, a empresa de educação médica número 1 do Brasil. Juntando ao time para ajudar a healthtech Glic Diabetes.',
    logoSrc: '/blog/joel-trajetoria/afya.png',
    logoAlt: 'Afya',
  },
  {
    ano: '2020',
    titulo: 'Product Manager na Memed',
    descricao:
      'Product Manager e Designer de Produto na Memed, uma empresa de Prescrição Digital juntando ao time na pandemia e subindo o market share de 8% até 64% o que resultou no Exit para a DNA Capital.',
    logoSrc: '/blog/joel-trajetoria/memed.png',
    logoAlt: 'Memed',
  },
] as const

export function JoelTrajectory() {
  return (
    <section className="mt-12 max-w-3xl">
      <h2 className="text-3xl font-bold" style={{ color: colors.black }}>
        Trajetória profissional
      </h2>
      <ol className="mt-8 space-y-8">
        {ITEMS.map((item) => (
          <li key={`${item.ano}-${item.titulo}`} className="flex gap-4 sm:gap-5">
            <div className="flex w-14 shrink-0 flex-col items-center gap-1.5 sm:w-16">
              <div
                className="relative size-12 overflow-hidden rounded-xl sm:size-14"
                style={{ backgroundColor: '#F0F0F0' }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.logoSrc}
                  alt={item.logoAlt}
                  className="size-full object-cover"
                />
              </div>
              <span className="text-xs font-medium" style={{ color: colors.grayMuted }}>
                {item.ano}
              </span>
            </div>

            <div className="min-w-0 flex-1 pt-0.5">
              <p className="text-lg font-bold leading-snug sm:text-xl" style={{ color: colors.black }}>
                {item.titulo}
              </p>
              <p className="text-sm leading-relaxed" style={{ color: '#282828' }}>
                {item.descricao}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
