import Appbar from "@/app/components/layout/appBar"
import { colors } from '@/app/colors'

export default function Dashboard() {
    return (
        <div className="w-full h-screen" style={{ backgroundColor: colors.white }}>
            <div className="">
                <Appbar />
            </div>
            <h1 style={{ color: colors.black }}>Dashboard</h1>
        </div>
    )
}