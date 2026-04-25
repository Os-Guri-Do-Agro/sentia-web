import { colors } from '@/app/colors'
import { Button as HeroButton, ButtonProps as HeroButtonProps } from '@heroui/react'
import { LucideIcon } from 'lucide-react'
import { IconeLoading } from '@/icons/icons'

type ButtonProps = HeroButtonProps & {
  text: string
  icon?: LucideIcon
  iconPosition?: 'left' | 'right'
  iconSize?: number
  loading?: boolean
}

const Button = ({ loading, text, icon: Icon, iconPosition = 'left', iconSize = 20, className = '', style, ...props }: ButtonProps) => {
  const disabledStyles = loading
    ? 'data-[disabled=true]:cursor-wait data-[disabled=true]:opacity-100'
    : 'data-[disabled=true]:cursor-not-allowed data-[disabled=true]:opacity-50'

  return (
    <HeroButton
      className={`rounded-[8px] p-6 font-medium ${className} ${disabledStyles}`}
      style={{ backgroundColor: colors.black, ...style }}
      isDisabled={loading || props.isDisabled}
      {...props}
    >
      {loading ? (
        <span className="inline-flex items-center gap-2">
          <IconeLoading className="size-5 animate-[spin_1.6s_linear_infinite]" />
          <span>{text}</span>
        </span>
      ) : (
        <>
          {Icon && iconPosition === 'left' && <Icon size={iconSize} />}
          {text}
          {Icon && iconPosition === 'right' && <Icon size={iconSize} />}
        </>
      )}
    </HeroButton>
  )
}

export default Button
