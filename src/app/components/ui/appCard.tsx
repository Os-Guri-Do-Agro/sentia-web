import { colors } from '@/app/colors'
import { LucideIcon } from 'lucide-react'
import Button from '@/app/components/ui/appButton'


type CardProps = {
    avatar: string,
    text: string,
    description: string,
  }
  
  const Card = ({ avatar, text, description }: CardProps) => {
    const Avatar = avatar
    return (
      <div className="">
        <h1>Card</h1>
      </div>
    )
  }
  
  export default Card