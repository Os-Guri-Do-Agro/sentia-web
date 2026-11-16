import type { SVGProps } from 'react'

const defaultSvg = {
    width: 24,
    height: 24,
    viewBox: '0 0 24 24',
    fill: 'none' as const,
    xmlns: 'http://www.w3.org/2000/svg',
}

export function IconeHome(props: SVGProps<SVGSVGElement>) {
    return (
        <svg {...defaultSvg} {...props}>
            <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M19.842 8.29901L13.842 3.63201C12.759 2.78901 11.242 2.78901 10.158 3.63201L4.158 8.29901C3.427 8.86701 3 9.74101 3 10.667V18C3 19.657 4.343 21 6 21H18C19.657 21 21 19.657 21 18V10.667C21 9.74101 20.573 8.86701 19.842 8.29901Z"
                stroke="currentColor"
                strokeWidth="1.5"
            />
            <path
                d="M16 14.238C13.79 16.448 10.208 16.448 8 14.238"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    )
}

export function IconeRelatorios(props: SVGProps<SVGSVGElement>) {
    return (
        <svg {...defaultSvg} {...props}>
            <path d="M18.0075 14.0058V19.0079C18.0075 20.1129 17.1117 21.0087 16.0066 21.0087H5.00205C3.89702 21.0087 3.00122 20.1129 3.00122 19.0079V5.00205C3.00122 3.89702 3.89702 3.00122 5.00205 3.00122H16.0066C17.1117 3.00122 18.0075 3.89702 18.0075 5.00205V8.0033" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path fillRule="evenodd" clipRule="evenodd" d="M13.0054 13.4196V16.0067H15.5924C15.8578 16.0067 16.1122 15.9012 16.2997 15.7135L20.3874 11.6258C21.2158 10.7969 21.2158 9.45352 20.3874 8.62459V8.62459C19.5585 7.7962 18.2151 7.7962 17.3862 8.62459L13.2985 12.7123C13.1109 12.8999 13.0054 13.1543 13.0054 13.4196Z" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M7.00293 12.005H10.0042" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M7.00293 16.0067H10.0042" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M7.00293 8.00338H14.0058" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    )
}

export function IconeConfiguracoes(props: SVGProps<SVGSVGElement>) {
    return (
        <svg {...defaultSvg} {...props}>
            <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M20.5412 14.5993L20.0795 14.8659C19.1509 15.402 18.5789 16.3927 18.5788 17.4649V17.9982C18.5788 19.0704 18.0068 20.0611 17.0782 20.5972C16.1496 21.1333 15.0056 21.1333 14.077 20.5972L13.6152 20.3306C12.6867 19.7945 11.5426 19.7945 10.614 20.3306L10.1522 20.5972C9.22365 21.1333 8.07963 21.1333 7.15107 20.5972C6.22251 20.0611 5.65047 19.0704 5.65043 17.9982V17.4649C5.6504 16.3927 5.07837 15.402 4.1498 14.8659L3.68806 14.5993C2.75951 14.0631 2.1875 13.0724 2.1875 12.0001C2.1875 10.9279 2.75951 9.93714 3.68806 9.40101L4.14984 9.13441C5.07841 8.5983 5.65044 7.60754 5.65047 6.53533V6.0021C5.65051 4.9299 6.22255 3.93916 7.15111 3.40306C8.07967 2.86696 9.22369 2.86695 10.1523 3.40302L10.6141 3.66964C11.5426 4.20576 12.6867 4.20576 13.6153 3.66964L14.0771 3.40302C15.0057 2.86695 16.1497 2.86696 17.0782 3.40306C18.0068 3.93916 18.5788 4.9299 18.5789 6.0021V6.53533C18.5789 7.60754 19.1509 8.5983 20.0795 9.13441L20.5413 9.40101C21.4698 9.93715 22.0418 10.9279 22.0418 12.0001C22.0418 13.0724 21.4698 14.0631 20.5412 14.5993Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <circle
                cx="12.0003"
                cy="12"
                r="3.00125"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    )
}

export function IconeSuporte(props: SVGProps<SVGSVGElement>) {
    return (
        <svg {...defaultSvg} {...props}>
            <circle cx="12" cy="12" r="9" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="12" cy="12" r="3.5" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M14.4746 9.52501L18.3629 5.63672" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M5.63672 18.3627L9.52485 14.4746" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M9.52501 9.52501L5.63672 5.63672" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M18.3627 18.3627L14.4746 14.4746" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

    )
}

export const IconeExposicao = (props: SVGProps<SVGSVGElement>) => {
    return (
        <svg {...defaultSvg} {...props}>
            <path d="M10 12L11.5 13.5L14.5 10.5" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path fillRule="evenodd" clipRule="evenodd" d="M3.5 10.767C3.5 15.1925 6.2472 19.1532 10.3923 20.7036L10.4223 20.7148C11.4399 21.0954 12.5607 21.095 13.578 20.7138L13.6024 20.7047C17.7512 19.1499 20.5 15.1842 20.5 10.7536V7.03023C20.5 6.15536 19.9314 5.38202 19.0963 5.12118L12.5963 3.09095C12.208 2.96968 11.792 2.96968 11.4037 3.09095L4.90374 5.12112C4.06864 5.38195 3.5 6.15529 3.5 7.03017V10.767Z" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    )
}

export const IconeDocsExternos = (props: SVGProps<SVGSVGElement>) => {
    return (
        <svg {...defaultSvg} {...props}>
            <path
                d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"
                stroke="black"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    )
}

export function IconeDenuncias(props: SVGProps<SVGSVGElement>) {
    return (
        <svg {...defaultSvg} {...props}>
            <path d="M17.5 11H19C20.1046 11 21 11.8954 21 13V19C21 20.1046 20.1046 21 19 21H5C3.89543 21 3 20.1046 3 19V13C3 11.8954 3.89543 11 5 11H6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path fillRule="evenodd" clipRule="evenodd" d="M17.5 7.82843V14C17.5 14.5523 17.0523 15 16.5 15H7.5C6.94772 15 6.5 14.5523 6.5 14V6C6.5 4.89543 7.39543 4 8.5 4H13.6716C14.202 4 14.7107 4.21071 15.0858 4.58579L16.9142 6.41421C17.2893 6.78928 17.5 7.29799 17.5 7.82843V7.82843Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M14 11.5H10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M14 8.5H10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    )
}

export const IconeGuiasProduto = (props: SVGProps<SVGSVGElement>) => {
    return (
        <svg {...defaultSvg} {...props}>
            <path fillRule="evenodd" clipRule="evenodd" d="M15.632 4.211L19.632 5.544C20.449 5.816 21 6.581 21 7.442V18.382C21 19.125 20.218 19.609 19.553 19.276L15.895 17.447C15.332 17.165 14.669 17.165 14.106 17.447L9.895 19.553C9.332 19.835 8.669 19.835 8.106 19.553L4.106 17.553C3.428 17.214 3 16.521 3 15.764V5.387C3 4.704 3.669 4.222 4.316 4.438L8.367 5.788C8.778 5.925 9.221 5.925 9.632 5.788L14.368 4.211C14.778 4.074 15.222 4.074 15.632 4.211V4.211Z" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M9 9.53V15.47" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M15 7.53V13.47" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

    )
}

export const IconeOndeEstaRisco = (props: SVGProps<SVGSVGElement>) => {
    return (
        <svg {...defaultSvg} {...props}>
            <path d="M9 18V21" stroke="#CCCCCC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path fillRule="evenodd" clipRule="evenodd" d="M8.29254 8.29214L5.29454 11.2932C5.00873 11.5793 4.92335 12.0094 5.0782 12.3829C5.23305 12.7565 5.59764 13 6.00202 13H11.998C12.4024 13 12.767 12.7565 12.9218 12.3829C13.0767 12.0093 12.9913 11.5793 12.7055 11.2932L9.7075 8.29213C9.31626 7.90262 8.68377 7.90262 8.29254 8.29214V8.29214Z" stroke="#CCCCCC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M10.9501 13L13.7645 16.3576C14.0141 16.6554 14.0686 17.0708 13.9043 17.4229C13.74 17.7749 13.3867 18 12.9981 18H5.00197C4.61343 18 4.26006 17.7749 4.09577 17.4229C3.93147 17.0708 3.986 16.6554 4.23559 16.3576L7.04998 13" stroke="#CCCCCC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M3 21H21" stroke="#CCCCCC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M17 17V21" stroke="#CCCCCC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M20.0994 10.5C21.0762 11.6927 21.2761 13.3422 20.6126 14.7336C19.9491 16.1251 18.5415 17.0081 17 17" stroke="#CCCCCC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="4.5" cy="4.5" r="1.5" stroke="#CCCCCC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M20.0994 10.5001C21.202 9.13397 21.2828 7.20799 20.2986 5.75431C19.3145 4.30062 17.4962 3.66035 15.8184 4.17662C14.1405 4.69289 12.9967 6.24457 13 8.00006" stroke="#CCCCCC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

    )
}

export function IconeUser(props: SVGProps<SVGSVGElement>) {
    return (
        <svg {...defaultSvg} {...props}>
            <path d="M10.1006 5.825C9.00064 6.925 9.00064 8.625 10.1006 9.725C11.2006 10.825 12.9006 10.825 14.0006 9.725C15.1006 8.625 15.0006 6.925 13.9006 5.825C12.8006 4.725 11.1006 4.725 10.1006 5.825" stroke="#323232" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M7 19.0254C7 16.2254 9.2 14.0254 12 14.0254C14.8 14.0254 17 16.2254 17 19.0254" stroke="#323232" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

    )
}

export function IconeLogout(props: SVGProps<SVGSVGElement>) {
    return (
        <svg {...defaultSvg} {...props}>
            <path d="M5.99805 15.0013V18.0026C5.99805 19.6601 7.34175 21.0038 8.9993 21.0038H18.003C19.6606 21.0038 21.0043 19.6601 21.0043 18.0026V5.99759C21.0043 4.34004 19.6606 2.99634 18.003 2.99634H8.9993C7.34175 2.99634 5.99805 4.34004 5.99805 5.99759V8.99884" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M12 15.0013L15.0013 12L12 8.99878" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M2.99609 12.0002H15.0011" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    )
}

export function IconeColaboradores(props: SVGProps<SVGSVGElement>) {
    return (
        <svg width="11" height="11" viewBox="0 0 11 11" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <path d="M2.05605 2.37139C2.67245 1.75501 3.65208 1.73446 4.24321 2.37139L4.30034 2.43116C4.86943 3.05898 4.85028 3.99621 4.24321 4.60338C3.61641 5.23018 2.63759 5.23018 2.01079 4.60338C1.36839 3.9608 1.44565 2.98179 2.05605 2.37139ZM3.6939 2.77701C3.37755 2.49546 2.88002 2.50193 2.5333 2.84864C2.15381 3.22813 2.14078 3.7787 2.48804 4.12613C2.85123 4.48933 3.40277 4.48933 3.76597 4.12613C4.12904 3.76295 4.12907 3.2118 3.76597 2.84864C3.76215 2.84482 3.75857 2.84072 3.75498 2.83677L3.6939 2.77701Z" fill="black" />
            <path d="M6.5111 2.37157C7.13126 1.7514 8.16456 1.73406 8.7545 2.38299C8.75549 2.38408 8.75617 2.38542 8.75714 2.38651C9.36953 3.01382 9.36505 3.98158 8.74308 4.60355C8.11628 5.23035 7.1379 5.23035 6.5111 4.60355C5.88434 3.97675 5.88431 2.99836 6.5111 2.37157ZM8.25485 2.83695C7.94476 2.49601 7.35813 2.47903 6.98834 2.84882C6.62516 3.212 6.62519 3.76311 6.98834 4.12631C7.35154 4.4895 7.90263 4.4895 8.26583 4.12631C8.62903 3.76311 8.62903 3.21201 8.26583 2.84882C8.26304 2.84602 8.2606 2.8429 8.25792 2.84003C8.25697 2.83901 8.25578 2.83798 8.25485 2.83695Z" fill="black" />
            <path d="M9.5625 8.55039C9.5625 7.47679 8.7236 6.63789 7.65 6.63789C6.5764 6.63789 5.7375 7.47679 5.7375 8.55039C5.7375 8.73679 5.5864 8.88789 5.4 8.88789C5.2136 8.88789 5.0625 8.73679 5.0625 8.55039C5.0625 7.47679 4.2236 6.63789 3.15 6.63789C2.0764 6.63789 1.2375 7.47679 1.2375 8.55039C1.2375 8.73679 1.0864 8.88789 0.9 8.88789C0.713604 8.88789 0.5625 8.73679 0.5625 8.55039C0.5625 7.10399 1.7036 5.96289 3.15 5.96289C4.12337 5.96289 4.95788 6.48001 5.4 7.25884C5.84212 6.48001 6.67663 5.96289 7.65 5.96289C9.0964 5.96289 10.2375 7.10399 10.2375 8.55039C10.2375 8.73679 10.0864 8.88789 9.9 8.88789C9.7136 8.88789 9.5625 8.73679 9.5625 8.55039Z" fill="black" />
        </svg>
    )
}


export function IconeScore(props: SVGProps<SVGSVGElement>) {
    return (
        <svg width="10" height="8" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <path d="M6.45863 0C7.17314 1.03377e-06 7.85805 0.286843 8.35927 0.796051L8.11299 1.03821L8.36064 0.797424C9.40075 1.86634 9.40073 3.56913 8.36064 4.63806L8.35927 4.63943L5.83104 7.20566L5.8315 7.20612C5.49891 7.54399 5.04446 7.73438 4.57036 7.73438C4.09626 7.73437 3.6418 7.54399 3.30922 7.20612L0.781449 4.63943L1.03185 4.3927H1.0323L0.781449 4.63943L0.780076 4.63806C-0.260032 3.56915 -0.260018 1.86635 0.780076 0.797424L1.02773 1.03821L0.781449 0.796051C1.28267 0.28686 1.96759 0 2.68208 0C3.39094 4.41414e-05 4.07026 0.282421 4.57036 0.784149C5.07046 0.282429 5.74978 3.73288e-05 6.45863 0ZM6.45863 0.703125C5.93266 0.703163 5.42872 0.914264 5.05971 1.28906H5.05925L4.82076 1.53168C4.75469 1.59872 4.66449 1.6365 4.57036 1.63651C4.47623 1.6365 4.38603 1.59871 4.31996 1.53168L4.08101 1.28906C3.71201 0.914256 3.20805 0.703169 2.68208 0.703125C2.15602 0.703125 1.65175 0.914177 1.2827 1.28906C0.509907 2.08468 0.509892 3.35082 1.2827 4.14642L3.81047 6.7131L3.88875 6.78497C4.07935 6.94342 4.32029 7.03125 4.57036 7.03125C4.85603 7.03125 5.12983 6.91667 5.33025 6.7131L7.85802 4.14642C8.63081 3.3508 8.63083 2.08467 7.85802 1.28906C7.48897 0.914176 6.9847 0.703126 6.45863 0.703125Z" fill="black" />
        </svg>
    )
}

export function IconeTurnover(props: SVGProps<SVGSVGElement>) {
    return (
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <path d="M6.09375 8.90625H4.6875C3.39328 8.90625 2.34375 7.85672 2.34375 6.5625V2.34375" stroke="black" strokeWidth="0.703125" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M5.15625 2.34375H6.5625C7.85672 2.34375 8.90625 3.39328 8.90625 4.6875V8.90625" stroke="black" strokeWidth="0.703125" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M3.51562 3.51562L2.34375 2.34375L1.17188 3.51562" stroke="black" strokeWidth="0.703125" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M7.5 7.5L8.90625 8.90625L10.3125 7.5" stroke="black" strokeWidth="0.703125" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    )
}

export function IconeImpactoPotencial(props: SVGProps<SVGSVGElement>) {
    return (
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <path d="M7.49512 7.96875L6.55762 8.90625L7.49512 9.84375" stroke="#1F1F1F" strokeWidth="0.703125" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M6.2877 3.55582C6.65379 3.92191 6.65379 4.51535 6.2877 4.88145C5.9216 5.24754 5.32816 5.24754 4.96207 4.88145C4.59598 4.51535 4.59598 3.92191 4.96207 3.55582C5.32816 3.18973 5.9216 3.18973 6.2877 3.55582" stroke="#1F1F1F" strokeWidth="0.703125" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M3.04688 3.51562V4.92188" stroke="#1F1F1F" strokeWidth="0.703125" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M8.20312 3.51562V4.92188" stroke="#1F1F1F" strokeWidth="0.703125" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M5.15625 7.03125H2.34375C1.82578 7.03125 1.40625 6.61172 1.40625 6.09375V2.34375C1.40625 1.82578 1.82578 1.40625 2.34375 1.40625H8.90625C9.42422 1.40625 9.84375 1.82578 9.84375 2.34375V5.15625" stroke="#1F1F1F" strokeWidth="0.703125" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M8.4375 7.03125H8.90625C9.42422 7.03125 9.84375 7.45078 9.84375 7.96875V7.96875C9.84375 8.48672 9.42422 8.90625 8.90625 8.90625H6.5625" stroke="#1F1F1F" strokeWidth="0.703125" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    )
}


export function IconeUmbrella(props: SVGProps<SVGSVGElement>) {
    return (
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <path d="M5.49023 10.2171V6.55711C5.49023 6.30444 5.69506 6.09961 5.94773 6.09961C6.20041 6.09961 6.40523 6.30444 6.40523 6.55711V10.2171C6.40523 10.6385 6.74636 10.9796 7.16774 10.9796C7.58912 10.9796 7.93024 10.6385 7.93024 10.2171C7.93024 9.96444 8.13507 9.75961 8.38774 9.75961C8.64041 9.75961 8.84524 9.96444 8.84524 10.2171C8.84524 11.1438 8.09446 11.8946 7.16774 11.8946C6.24101 11.8946 5.49023 11.1438 5.49023 10.2171Z" fill="black" />
            <path d="M5.49023 1.6775V0.4575C5.49023 0.20483 5.69506 0 5.94773 0C6.2004 0 6.40523 0.20483 6.40523 0.4575V1.6775C6.40523 1.93017 6.2004 2.135 5.94773 2.135C5.69506 2.135 5.49023 1.93017 5.49023 1.6775Z" fill="black" />
            <path d="M5.94778 1.21973C7.43667 1.21973 8.75297 1.72809 9.87942 2.73281L9.88121 2.734C10.9936 3.73665 11.6663 4.99486 11.8905 6.48932C11.9103 6.621 11.8713 6.75477 11.7845 6.85568C11.6976 6.9566 11.571 7.01473 11.4378 7.01473H0.457774C0.32459 7.01473 0.197985 6.9566 0.111075 6.85568C0.0242083 6.75477 -0.0147125 6.621 0.0050394 6.48932C0.229208 4.99486 0.901974 3.73665 2.01435 2.734L2.01613 2.73281C3.14258 1.72809 4.45888 1.21973 5.94778 1.21973ZM5.94778 2.13473C4.6881 2.13473 3.58769 2.55739 2.62554 3.41549L2.62494 3.41489C1.80569 4.15387 1.27085 5.04586 1.01416 6.09973H10.8814C10.6247 5.04572 10.0895 4.15392 9.27002 3.41489V3.41549C8.30787 2.55739 7.20746 2.13473 5.94778 2.13473Z" fill="black" />
        </svg>
    )
}

export function IconInstagram({ className }: { className?: string }) {
    return (
        <svg className={className} width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path fillRule="evenodd" clipRule="evenodd" d="M9.99467 4H22.0067C25.316 4 28 6.68267 28 9.99467V22.0067C28 25.316 25.3173 28 22.0053 28H9.99467C6.684 28 4 25.3173 4 22.0053V9.99467C4 6.684 6.68267 4 9.99467 4V4Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M22.5986 8.95055C22.3506 8.95189 22.1493 9.15322 22.1493 9.40122C22.1493 9.64922 22.3519 9.85055 22.5999 9.85055C22.8479 9.85055 23.0493 9.64922 23.0493 9.40122C23.0506 9.15189 22.8479 8.95055 22.5986 8.95055" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M19.3943 12.6058C21.2688 14.4804 21.2688 17.5195 19.3943 19.3941C17.5198 21.2686 14.4806 21.2686 12.6061 19.3941C10.7316 17.5195 10.7316 14.4804 12.6061 12.6058C14.4806 10.7313 17.5198 10.7313 19.3943 12.6058" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

    )
}

export function IconLinkedIn({ className }: { className?: string }) {
    return (
        <svg className={className} width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M11.5319 14.0986V20.644" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M15.8936 20.644V16.8253C15.8936 15.3186 17.1136 14.0986 18.6202 14.0986V14.0986C20.1269 14.0986 21.3469 15.3186 21.3469 16.8253V20.644" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M11.5291 10.1441C11.3784 10.1441 11.2558 10.2667 11.2571 10.4174C11.2571 10.5681 11.3798 10.6907 11.5304 10.6907C11.6811 10.6907 11.8038 10.5681 11.8038 10.4174C11.8024 10.2654 11.6798 10.1441 11.5291 10.1441" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M25.428 6.57199C30.6347 11.7787 30.6347 20.2213 25.428 25.428C20.2213 30.6347 11.7787 30.6347 6.57199 25.428C1.36533 20.2213 1.36533 11.7787 6.57199 6.57199C11.7787 1.36533 20.2213 1.36533 25.428 6.57199" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

    )
}

export function IconeSend(props: SVGProps<SVGSVGElement>) {
    return (
        <svg width="56" height="56" viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <rect width="56" height="56" rx="28" fill="#F5F5F5" />
            <path d="M16 39.1667H33.3333" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path fillRule="evenodd" clipRule="evenodd" d="M19.5147 32.0145L16 28.4998L18.0707 27.4652C18.4467 27.2772 18.888 27.2772 19.2627 27.4652L21.3333 28.4998L25.5893 25.8638L20 20.5305L24 19.1665L30.6667 23.1665L36.9427 19.5798C38.4773 18.7025 40.4253 19.5345 40.8533 21.2492V21.2492C41.1387 22.3878 40.644 23.5798 39.6373 24.1838L28.4333 30.9065C28.1467 31.0785 27.8293 31.1958 27.5 31.2505L20.676 32.3878C20.252 32.4572 19.8187 32.3185 19.5147 32.0145Z" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

    )
}

export function IconeLoading(props: SVGProps<SVGSVGElement>) {
    return (
        <svg width="25" height="25" viewBox="0 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <path d="M21.0086 12.0051H18.0073" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M3.00146 12.0051H6.00271" stroke="#AAAAAA" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M12.0051 3.00122V6.00247" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M12.0051 21.0088V18.0076" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M18.3719 18.3716L16.25 16.2498" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M5.63818 5.63843L7.76007 7.76031" stroke="#AAAAAA" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M16.25 7.76031L18.3719 5.63843" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M7.76007 16.2498L5.63818 18.3716" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

    )
}

export function IconeAguardandoFinalizar(props: SVGProps<SVGSVGElement>) {
    return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <path d="M9 18V21" stroke="#CCCCCC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path fillRule="evenodd" clipRule="evenodd" d="M8.29254 8.29214L5.29454 11.2932C5.00873 11.5793 4.92335 12.0094 5.0782 12.3829C5.23305 12.7565 5.59764 13 6.00202 13H11.998C12.4024 13 12.767 12.7565 12.9218 12.3829C13.0767 12.0093 12.9913 11.5793 12.7055 11.2932L9.7075 8.29213C9.31626 7.90262 8.68377 7.90262 8.29254 8.29214V8.29214Z" stroke="#CCCCCC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M10.9501 13L13.7645 16.3576C14.0141 16.6554 14.0686 17.0708 13.9043 17.4229C13.74 17.7749 13.3867 18 12.9981 18H5.00197C4.61343 18 4.26006 17.7749 4.09577 17.4229C3.93147 17.0708 3.986 16.6554 4.23559 16.3576L7.04998 13" stroke="#CCCCCC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M3 21H21" stroke="#CCCCCC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M17 17V21" stroke="#CCCCCC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M20.0994 10.5C21.0762 11.6927 21.2761 13.3422 20.6126 14.7336C19.9491 16.1251 18.5415 17.0081 17 17" stroke="#CCCCCC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="4.5" cy="4.5" r="1.5" stroke="#CCCCCC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M20.0994 10.5003C21.202 9.13422 21.2828 7.20823 20.2986 5.75455C19.3145 4.30087 17.4962 3.66059 15.8184 4.17686C14.1405 4.69313 12.9967 6.24482 13 8.00031" stroke="#CCCCCC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

    )
}

export function IconeExposicaoAoRisco(props: SVGProps<SVGSVGElement>) {
    return (
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <path d="M2.74414 7.81047C3.89039 6.37734 5.59477 5.46484 7.50102 5.46484C9.40727 5.46484 11.1116 6.37672 12.2579 7.81047" stroke="currentColor" strokeWidth="0.9375" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M4.71094 9.90281C5.34781 8.99469 6.35594 8.39844 7.50219 8.39844C8.64844 8.39844 9.65656 8.99469 10.2934 9.90281" stroke="currentColor" strokeWidth="0.9375" strokeLinecap="round" strokeLinejoin="round" />
            <path fillRule="evenodd" clipRule="evenodd" d="M8.42134 11.8969L13.4138 6.58C13.8951 6.0675 13.857 5.26062 13.3357 4.78875C11.7626 3.36375 9.72884 2.5 7.50197 2.5C5.27509 2.5 3.24134 3.36375 1.66822 4.78875C1.14697 5.26062 1.10884 6.0675 1.59009 6.58L6.58259 11.8975C7.08822 12.435 7.91572 12.435 8.42134 11.8969Z" stroke="currentColor" strokeWidth="0.9375" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

    )
}

export function IconeAutuacao(props: SVGProps<SVGSVGElement>) {
    return (
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <path fillRule="evenodd" clipRule="evenodd" d="M12.5 11.875H2.5C1.80937 11.875 1.25 11.3156 1.25 10.625V4.375C1.25 3.68437 1.80937 3.125 2.5 3.125H12.5C13.1906 3.125 13.75 3.68437 13.75 4.375V10.625C13.75 11.3156 13.1906 11.875 12.5 11.875Z" stroke="currentColor" strokeWidth="0.9375" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M8.60485 6.39515C9.21505 7.00534 9.21505 7.99466 8.60485 8.60485C7.99466 9.21505 7.00534 9.21505 6.39515 8.60485C5.78495 7.99466 5.78495 7.00534 6.39515 6.39515C7.00534 5.78495 7.99466 5.78495 8.60485 6.39515" stroke="#323232" strokeWidth="0.9375" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M3.75 5.9375V9.0625" stroke="#323232" strokeWidth="0.9375" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M11.25 5.9375V9.0625" stroke="#323232" strokeWidth="0.9375" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

    )
}

export function IconeCombinarRelatorio(props: SVGProps<SVGSVGElement>) {
    return (
        <svg width="27" height="27" viewBox="0 0 27 27" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <path d="M19.6652 17.7134L16.0757 14.1228" stroke="currentColor" strokeWidth="1.625" />
            <path d="M11.8879 9.93508L8.29736 6.34558" stroke="currentColor" strokeWidth="1.625" />
            <path fillRule="evenodd" clipRule="evenodd" d="M12.7334 3.60136L14.6311 5.49907C15.0982 5.96667 15.0982 6.72434 14.6311 7.19194L9.19479 12.6271C8.0381 13.7838 8.0381 15.6592 9.19479 16.8159V16.8159C10.3515 17.9726 12.2269 17.9726 13.3836 16.8159L18.8188 11.3797C19.2864 10.9125 20.0441 10.9125 20.5117 11.3797L22.4094 13.2774C22.6347 13.5012 22.7615 13.8057 22.7615 14.1233C22.7615 14.4409 22.6347 14.7454 22.4094 14.9692L16.9731 20.4054C13.8337 23.5439 8.74472 23.5439 5.6053 20.4054V20.4054C2.46685 17.266 2.46685 12.177 5.6053 9.03763L11.0416 3.60136C11.2654 3.376 11.5698 3.24927 11.8875 3.24927C12.2051 3.24927 12.5095 3.376 12.7334 3.60136Z" stroke="currentColor" strokeWidth="1.625" />
        </svg>
    )
}

export function IconeRelatorioExposicaoFinanceira(props: SVGProps<SVGSVGElement>) {
    return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <path fillRule="evenodd" clipRule="evenodd" d="M17.6566 5.35098V5.35098C20.7808 8.48993 20.7808 13.5635 17.6566 16.7025V16.7025L14.3448 20.0254C13.0558 21.3205 10.9609 21.3255 9.66578 20.0365L9.65478 20.0254L6.34288 16.7025C3.21874 13.5635 3.21871 8.48998 6.34282 5.35098V5.35098C9.45231 2.22678 14.5057 2.21485 17.6299 5.32433L17.6566 5.35098H17.6566Z" stroke="#323232" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M12 7.5V8.30786" stroke="#323232" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M10 9.92362C10.1168 8.93105 11.005 8.21351 12 8.3079" stroke="#323232" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M12 15.5V14.6921" stroke="#323232" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M14 13.0764C13.8832 14.069 12.995 14.7865 12 14.6921" stroke="#323232" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M13.9491 9.57102C13.6482 8.76692 12.8569 8.25409 12 8.3078" stroke="#323232" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M10.0509 13.429C10.3518 14.2331 11.1431 14.7459 12 14.6922" stroke="#323232" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M10 9.92358V9.92358C10 10.6076 10.4828 11.1966 11.1536 11.3307L12.8464 11.6693C13.5172 11.8034 14 12.3924 14 13.0764V13.0764" stroke="#323232" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

    )
}

export function IconeRelatorioTransparenciaSalarial(props: SVGProps<SVGSVGElement>) {
    return (
        <svg width="25" height="25" viewBox="0 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <path fillRule="evenodd" clipRule="evenodd" d="M9.00378 15.0062L12.1551 14.617C12.3765 14.5899 12.5825 14.4895 12.7403 14.3319L20.3745 6.70274C21.2198 5.85699 21.2198 4.48621 20.3745 3.64046V3.64046C19.5288 2.79514 18.158 2.79514 17.3122 3.64046L9.74909 11.2036C9.59592 11.3567 9.49657 11.5554 9.46598 11.7698L9.00378 15.0062Z" stroke="#323232" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="11.5048" cy="12.5053" r="8.50354" stroke="#323232" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

    )
}

export function IconeRelatorioDocumentosTrabalhistas(props: SVGProps<SVGSVGElement>) {
    return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <path d="M17.5 11H19C20.1046 11 21 11.8954 21 13V19C21 20.1046 20.1046 21 19 21H5C3.89543 21 3 20.1046 3 19V13C3 11.8954 3.89543 11 5 11H6.5" stroke="#323232" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path fillRule="evenodd" clipRule="evenodd" d="M17.5 7.82843V14C17.5 14.5523 17.0523 15 16.5 15H7.5C6.94772 15 6.5 14.5523 6.5 14V6C6.5 4.89543 7.39543 4 8.5 4H13.6716C14.202 4 14.7107 4.21071 15.0858 4.58579L16.9142 6.41421C17.2893 6.78928 17.5 7.29799 17.5 7.82843V7.82843Z" stroke="#323232" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M14 11.5H10" stroke="#323232" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M14 8.5H10" stroke="#323232" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

    )
}

export function IconeRelatorioInsightsRiscos(props: SVGProps<SVGSVGElement>) {
    return (
        <svg width="25" height="25" viewBox="0 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <path fillRule="evenodd" clipRule="evenodd" d="M11.0046 6.00254C11.5573 5.45046 12.4528 5.45046 13.0055 6.00254C12.4534 5.44985 12.4534 4.5544 13.0055 4.00171C12.4528 4.55379 11.5573 4.55379 11.0046 4.00171C11.5567 4.5544 11.5567 5.44985 11.0046 6.00254Z" stroke="#323232" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path fillRule="evenodd" clipRule="evenodd" d="M18.0074 6.00254C18.5601 5.45046 19.4556 5.45046 20.0083 6.00254C19.4562 5.44985 19.4562 4.5544 20.0083 4.00171C19.4556 4.55379 18.5601 4.55379 18.0074 4.00171C18.5595 4.5544 18.5595 5.44985 18.0074 6.00254Z" stroke="#323232" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path fillRule="evenodd" clipRule="evenodd" d="M12.006 9.88171C12.5918 9.29592 13.542 9.29636 14.1278 9.88215C14.7135 10.4679 14.714 11.4181 14.1282 12.0039L6.56378 19.5683C5.97799 20.1541 5.0278 20.1537 4.44201 19.5679C3.85623 18.9821 3.85578 18.0319 4.44157 17.4461L12.006 9.88171Z" stroke="#323232" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path fillRule="evenodd" clipRule="evenodd" d="M18.0074 13.0055C18.5601 12.4534 19.4556 12.4534 20.0083 13.0055C19.4562 12.4528 19.4562 11.5573 20.0083 11.0046C19.4556 11.5567 18.5601 11.5567 18.0074 11.0046C18.5595 11.5573 18.5595 12.4528 18.0074 13.0055Z" stroke="#323232" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

    )
}


export function IconeMapeamento(props: SVGProps<SVGSVGElement>) {
    return (
        <svg width="19" height="19" viewBox="0 0 19 19" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <path fillRule="evenodd" clipRule="evenodd" d="M6.44425 3.24319L3.36381 4.26975C2.73463 4.47922 2.3103 5.06835 2.3103 5.73141V14.1564C2.3103 14.7286 2.91253 15.1013 3.42465 14.8449L6.24171 13.4364C6.67528 13.2192 7.18586 13.2192 7.61944 13.4364L10.8624 15.0582C11.2959 15.2754 11.8065 15.2754 12.2401 15.0582L15.3205 13.518C15.8427 13.2569 16.1723 12.7232 16.1723 12.1403V4.14884C16.1723 3.62286 15.6571 3.25166 15.1588 3.41801L12.0391 4.45765C11.7226 4.56316 11.3814 4.56316 11.0649 4.45765L7.41767 3.24319C7.10192 3.13769 6.75999 3.13769 6.44425 3.24319V3.24319Z" stroke="black" strokeWidth="1.15516" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M11.5516 7.33984V11.9143" stroke="black" strokeWidth="1.15516" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M6.93095 5.79883V10.3733" stroke="black" strokeWidth="1.15516" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

    )
}

export function IconePlanoAcao(props: SVGProps<SVGSVGElement>) {
    return (
        <svg width="19" height="19" viewBox="0 0 19 19" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <path d="M14.209 10.6972C14.5611 10.4447 14.8932 10.1652 15.2021 9.86133" stroke="black" strokeWidth="1.00114" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M3.28809 9.86133C3.59691 10.166 3.92894 10.4463 4.28117 10.6996" stroke="black" strokeWidth="1.00114" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M8.0896 4.13659V2.69666C8.0896 2.05842 8.607 1.54102 9.24524 1.54102V1.54102C9.88349 1.54102 10.4009 2.05842 10.4009 2.69666V4.13737" stroke="black" strokeWidth="1.00114" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="9.24513" cy="6.16383" r="2.31129" stroke="black" strokeWidth="1.15516" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M9.94709 8.37034L13.8516 16.1794H15.4087V13.0977L11.4749 5.23084C11.0526 4.38625 10.1895 3.85267 9.24523 3.85254V3.85254C8.30098 3.85267 7.43783 4.38625 7.0156 5.23084L3.08179 13.0977V16.1794H4.62265L8.52719 8.37034" stroke="black" strokeWidth="1.00114" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M11.7359 11.9482C10.1082 12.4493 8.36701 12.4472 6.74048 11.9421" stroke="black" strokeWidth="1.00114" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M9.20656 6.16354C9.20656 6.18481 9.2238 6.20206 9.24508 6.20206C9.26635 6.20206 9.2836 6.18481 9.2836 6.16354C9.2836 6.14226 9.26635 6.12501 9.24508 6.12501C9.2238 6.12501 9.20656 6.14226 9.20656 6.16354" stroke="black" strokeWidth="1.00114" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    )
}

export function IconeDocumentacao(props: SVGProps<SVGSVGElement>) {
    return (
        <svg width="19" height="19" viewBox="0 0 19 19" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <path d="M15.402 13.8626H5.39062" stroke="black" strokeWidth="1.00114" strokeLinecap="round" strokeLinejoin="round" />
            <path fillRule="evenodd" clipRule="evenodd" d="M5.39065 16.1724H14.632C15.0571 16.1724 15.4021 15.8274 15.4021 15.4023V11.5518H5.39065C4.11458 11.5518 3.08032 12.586 3.08032 13.8621V13.8621C3.08032 15.1382 4.11458 16.1724 5.39065 16.1724Z" stroke="black" strokeWidth="1.00114" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M8.47119 5.39091H11.5516" stroke="black" strokeWidth="1.00114" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M8.47119 8.47099H11.5516" stroke="black" strokeWidth="1.00114" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M5.39067 2.31055V11.5519" stroke="black" strokeWidth="1.00114" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M3.08032 13.8622V4.62087C3.08032 3.3448 4.11458 2.31055 5.39065 2.31055H14.632C15.0571 2.31055 15.4021 2.65556 15.4021 3.08066V11.5519" stroke="black" strokeWidth="1.00114" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

    )
}

export function IconeResumoPlanoAcao(props: SVGProps<SVGSVGElement>) {
    return (
        <svg width="11" height="11" viewBox="0 0 11 11" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <path fillRule="evenodd" clipRule="evenodd" d="M3.96436 6.60784L5.35192 6.43649C5.44941 6.42454 5.54011 6.38035 5.60961 6.31095L8.97103 2.95173C9.34323 2.57934 9.34323 1.97577 8.97103 1.60337V1.60337C8.59863 1.23117 7.99506 1.23117 7.62267 1.60337L4.29252 4.93352C4.22508 5.00094 4.18133 5.08843 4.16786 5.18284L3.96436 6.60784Z" stroke="#323232" strokeWidth="0.660468" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="5.06574" cy="5.50593" r="3.74421" stroke="#323232" strokeWidth="0.660468" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    )
}

export function IconePlanoSemResponsavel(props: SVGProps<SVGSVGElement>) {
    return (
        <svg width="11" height="11" viewBox="0 0 11 11" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <path d="M5.28339 4.84437V3.52344" stroke="#323232" strokeWidth="0.660468" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M5.28329 6.05379C5.26879 6.05379 5.25487 6.05955 5.24462 6.0698C5.23436 6.08006 5.22859 6.09397 5.22859 6.10848V6.10917C5.22873 6.13143 5.24226 6.15141 5.26288 6.15981C5.2835 6.1682 5.30715 6.16334 5.32279 6.1475C5.33843 6.13166 5.343 6.10796 5.33435 6.08745C5.3257 6.06694 5.30555 6.05365 5.28329 6.05379" stroke="#323232" strokeWidth="0.660468" strokeLinecap="round" strokeLinejoin="round" />
            <path fillRule="evenodd" clipRule="evenodd" d="M1.11036 4.67595C0.78422 4.31514 0.808568 3.75922 1.165 3.4283C2.27429 2.36648 3.74827 1.77007 5.28382 1.76172C6.81938 1.77007 8.29336 2.36649 9.40264 3.42832C9.7591 3.75925 9.78343 4.31521 9.45724 4.67601L5.93278 8.52111C5.76598 8.7031 5.53045 8.80671 5.28358 8.8067C5.03672 8.80669 4.8012 8.70307 4.6344 8.52107L1.11036 4.67595Z" stroke="#323232" strokeWidth="0.660468" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

    )
}

export function IconeEstrela(props: SVGProps<SVGSVGElement>) {
    return (
        <svg width="8" height="8" viewBox="0 0 8 8" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3.85676 1.69336C4.05771 1.69356 4.22753 1.84235 4.25416 2.04154L4.30999 2.45767L4.32578 2.54875C4.42423 2.99735 4.79368 3.34185 5.25536 3.40342L5.67149 3.45887C5.87073 3.48551 6.01954 3.65563 6.01967 3.85664H5.7376L6.01967 3.85701C6.01948 4.05795 5.87068 4.22778 5.67149 4.2544L5.25536 4.31023C4.76295 4.37591 4.37566 4.7632 4.30999 5.25561L4.25416 5.67174C4.22753 5.87092 4.05771 6.01972 3.85676 6.01992L3.85639 5.73785V6.01992C3.65539 6.01979 3.48526 5.87097 3.45863 5.67174L3.40317 5.25561C3.34161 4.79392 2.9971 4.42447 2.54851 4.32602L2.45743 4.31023L2.0413 4.2544C1.84211 4.22778 1.69331 4.05795 1.69312 3.85701L1.97519 3.85664H1.69312C1.69325 3.65563 1.84206 3.48551 2.0413 3.45887L2.45743 3.40342L2.54851 3.38726C2.99709 3.2888 3.34161 2.91935 3.40317 2.45767L3.45863 2.04154C3.48526 1.84231 3.65539 1.69349 3.85639 1.69336V1.84394L3.85676 1.69336ZM3.85639 2.93366C3.68747 3.35364 3.3534 3.68771 2.93342 3.85664C3.35328 4.02551 3.68741 4.35944 3.85639 4.77925C4.02532 4.35956 4.35932 4.02556 4.779 3.85664C4.3592 3.68766 4.02526 3.35353 3.85639 2.93366Z" fill="#306ED0" />
        </svg>

    )
}

export function IconeRelatorioEstrela(props: SVGProps<SVGSVGElement>) {
    return (
        <svg
            width="14"
            height="14"
            viewBox="7.8 7.8 14.4 14.4"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden
            {...props}
        >
            <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M15.0062 21.2586V21.2586C15.2048 21.2585 15.3726 21.1115 15.3989 20.9147L15.584 19.5317C15.8582 17.4755 17.4757 15.8579 19.5319 15.5838L20.9149 15.3987C21.1117 15.3724 21.2587 15.2046 21.2588 15.006V15.006C21.2587 14.8075 21.1117 14.6397 20.9149 14.6134L19.5319 14.4283C17.4757 14.1541 15.8582 12.5365 15.584 10.4804L15.3989 9.09731C15.3726 8.90052 15.2048 8.75355 15.0062 8.75342V8.75342C14.8077 8.75355 14.6399 8.90052 14.6136 9.09731L14.4285 10.4804C14.1543 12.5365 12.5367 14.1541 10.4806 14.4283L9.09752 14.6134C8.90074 14.6397 8.75376 14.8075 8.75363 15.006V15.006C8.75376 15.2046 8.90074 15.3724 9.09752 15.3987L10.4806 15.5838C12.5367 15.8579 14.1543 17.4755 14.4285 19.5317L14.6136 20.9147C14.6399 21.1115 14.8077 21.2585 15.0062 21.2586V21.2586Z"
                stroke="currentColor"
                strokeWidth="1.875"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    )
}

/** Sparkles do card Relatórios no Resumo Geral (home). */
export function IconeResumoRelatoriosSparkle(props: SVGProps<SVGSVGElement>) {
    return (
        <svg
            width="24"
            height="21"
            viewBox="0 0 24 21"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden
            {...props}
        >
            <path
                d="M6.24104 3.30173C6.58891 2.65392 7.2647 2.24976 8 2.24976C8.7353 2.24976 9.41109 2.65392 9.75896 3.30173L11.3103 6.14084C11.4941 6.47835 11.7714 6.75565 12.1089 6.93946L14.948 8.49079C15.5958 8.83866 16 9.51445 16 10.2498C16 10.9851 15.5958 11.6608 14.948 12.0087L12.1089 13.5601C11.7714 13.7439 11.4941 14.0212 11.3103 14.3587L9.75896 17.1978C9.41109 17.8456 8.7353 18.2498 8 18.2498C7.2647 18.2498 6.58891 17.8456 6.24104 17.1978L4.6897 14.3587C4.5059 14.0212 4.2286 13.7439 3.89109 13.5601L1.05197 12.0087C0.404165 11.6608 0 10.9851 0 10.2498C0 9.51445 0.404165 8.83866 1.05197 8.49079L3.89109 6.93946C4.2286 6.75565 4.5059 6.47835 4.6897 6.14084L6.24104 3.30173Z"
                fillRule="evenodd"
                clipRule="evenodd"
                fill="url(#paint0_resumo_relatorios_sparkle)"
            />
            <path
                d="M16.9492 0.394489C17.0796 0.151562 17.333 0 17.6088 0C17.8845 0 18.1379 0.151562 18.2684 0.394489L18.8501 1.45916C18.9191 1.58572 19.023 1.68971 19.1496 1.75864L20.2143 2.34039C20.4572 2.47084 20.6088 2.72426 20.6088 3C20.6088 3.27574 20.4572 3.52916 20.2143 3.65961L19.1496 4.24136C19.023 4.31029 18.9191 4.41428 18.8501 4.54084L18.2684 5.60551C18.1379 5.84844 17.8845 6 17.6088 6C17.333 6 17.0796 5.84844 16.9492 5.60551L16.3674 4.54084C16.2985 4.41428 16.1945 4.31029 16.0679 4.24136L15.0033 3.65961C14.7603 3.52916 14.6088 3.27574 14.6088 3C14.6088 2.72426 14.7603 2.47084 15.0033 2.34039L16.0679 1.75864C16.1945 1.68971 16.2985 1.58572 16.3674 1.45916L16.9492 0.394489Z"
                fillRule="evenodd"
                clipRule="evenodd"
                fill="url(#paint1_resumo_relatorios_sparkle)"
            />
            <path
                d="M19.1206 13.2103C19.2946 12.8864 19.6325 12.6843 20.0001 12.6843C20.3678 12.6843 20.7057 12.8864 20.8796 13.2103L21.6553 14.6299C21.7472 14.7986 21.8858 14.9373 22.0546 15.0292L23.4741 15.8048C23.798 15.9788 24.0001 16.3167 24.0001 16.6843C24.0001 17.052 23.798 17.3899 23.4741 17.5638L22.0546 18.3395C21.8858 18.4314 21.7472 18.57 21.6553 18.7388L20.8796 20.1583C20.7057 20.4822 20.3678 20.6843 20.0001 20.6843C19.6325 20.6843 19.2946 20.4822 19.1206 20.1583L18.345 18.7388C18.2531 18.57 18.1144 18.4314 17.9457 18.3395L16.5261 17.5638C16.2022 17.3899 16.0001 17.052 16.0001 16.6843C16.0001 16.3167 16.2022 15.9788 16.5261 15.8048L17.9457 15.0292C18.1144 14.9373 18.2531 14.7986 18.345 14.6299L19.1206 13.2103Z"
                fillRule="evenodd"
                clipRule="evenodd"
                fill="white"
            />
            <defs>
                <linearGradient
                    id="paint0_resumo_relatorios_sparkle"
                    x1="10.9959"
                    y1="14.2453"
                    x2="5.81818"
                    y2="-6.47752"
                    gradientUnits="userSpaceOnUse"
                >
                    <stop stopColor="white" />
                    <stop offset="0.807692" stopColor="#7D24E7" />
                </linearGradient>
                <linearGradient
                    id="paint1_resumo_relatorios_sparkle"
                    x1="18.7322"
                    y1="4.49834"
                    x2="16.7906"
                    y2="-3.27273"
                    gradientUnits="userSpaceOnUse"
                >
                    <stop stopColor="white" />
                    <stop offset="0.788462" stopColor="#7D24E7" stopOpacity="0" />
                </linearGradient>
            </defs>
        </svg>
    )
}

export function IconePublicarQuestionario(props: SVGProps<SVGSVGElement>) {
    return (
        <svg
            width="25"
            height="25"
            viewBox="0 0 25 25"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden
            {...props}
        >
            <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M11.0875 8.9548C6.19949 9.50645 2.50451 13.6397 2.50195 18.5588V19.1711C4.62633 16.6119 7.76201 15.1077 11.0875 15.0523V18.2807C11.0876 18.7491 11.3554 19.1763 11.7769 19.3805C12.1985 19.5848 12.6996 19.5303 13.0674 19.2401L21.0607 12.9285C21.3445 12.7048 21.5101 12.3634 21.5101 12.0021C21.5101 11.6407 21.3445 11.2993 21.0607 11.0757L13.0674 4.76405C12.6996 4.47388 12.1985 4.41933 11.7769 4.6236C11.3554 4.82787 11.0876 5.25504 11.0875 5.72345V8.9548Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    )
}

export function IconeTreinamentos(props: SVGProps<SVGSVGElement>) {
    return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <circle cx="12" cy="14.5" r="6.5" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="12" cy="14.5" r="2.5" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M12.4111 8.0113L15.6204 3.42654C15.8076 3.15922 16.1133 3.00001 16.4397 3H19.9984C20.3713 3 20.7132 3.20746 20.8854 3.53819C21.0576 3.86893 21.0315 4.268 20.8176 4.57347L16.877 10.2029" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M11.5892 8.0113L8.37993 3.42654C8.1928 3.15921 7.88701 3 7.5607 3H4.00196C3.62908 3 3.28717 3.20746 3.11498 3.53819C2.94278 3.86893 2.9689 4.268 3.18273 4.57347L7.12337 10.2029" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    )
}

export function IconeAtualizacoesTrabalhistas(props: SVGProps<SVGSVGElement>) {
    return (
        <svg {...defaultSvg} {...props}>
            <path d="M15 10C15 10 18.502 7.125 18.502 4.5C18.502 2.567 16.934 1 15 1C13.066 1 11.498 2.567 11.498 4.5C11.498 7.125 15 10 15 10Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M15.001 4.35001C15.139 4.35001 15.251 4.46201 15.25 4.60001C15.25 4.73801 15.138 4.85001 15 4.85001C14.862 4.85001 14.75 4.73801 14.75 4.60001C14.75 4.46201 14.862 4.35001 15.001 4.35001" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M11.531 4.02499C6.78 4.27099 3 8.18799 3 13C3 17.971 7.029 22 12 22C16.971 22 21 17.971 21 13C21 10.348 19.848 7.97199 18.023 6.32899" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M7.99996 21.068V20.997C7.99996 18.997 12 19.233 12 16.997C12 14.997 8.99996 14.997 8.99996 11.997C8.99996 9.16901 6.99996 8.99701 3.99996 8.99701H3.93896" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M17.97 19.72C17.819 19.662 17.669 19.601 17.526 19.517C16.09 18.677 15.608 16.833 16.447 15.397C17.287 13.961 19.131 13.479 20.567 14.318C20.673 14.38 20.762 14.458 20.858 14.53" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    )
}

export function IconeCheckCertificadoAzul(props: SVGProps<SVGSVGElement>) {
    return (
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <path
                d="M3.12412 8.38845C3.07228 5.45989 5.45983 3.07233 8.38841 3.12418C9.81363 3.14935 11.1872 2.5844 12.183 1.56427C14.217 -0.519416 17.5702 -0.522269 19.6047 1.56079L19.666 1.62355C20.6657 2.64691 22.0398 3.22005 23.4703 3.21124C26.4131 3.19326 28.8068 5.58689 28.7887 8.52972C28.7799 9.96015 29.353 11.3344 30.3764 12.3339L30.4392 12.3952C32.5223 14.4299 32.5194 17.7829 30.4357 19.817C29.4157 20.8128 28.8506 22.1863 28.8758 23.6116C28.9276 26.5401 26.5402 28.9276 23.6116 28.8758C22.1863 28.8506 20.8128 29.4157 19.8169 30.4357C17.7829 32.5194 14.4299 32.5223 12.3952 30.4392L12.3339 30.3764C11.3343 29.353 9.96023 28.7799 8.52968 28.7887C5.58696 28.8067 3.1932 26.4131 3.21119 23.4704C3.21999 22.0398 2.64686 20.6656 1.62349 19.666L1.56074 19.6048C-0.522331 17.5702 -0.519356 14.2171 1.56433 12.183C2.58435 11.1872 3.1493 9.81367 3.12412 8.38845Z"
                fill="#1DA1F2"
            />
            <path
                d="M20.0001 12.5714L14.1073 18.4643L11.4287 15.7857"
                stroke="white"
                strokeWidth="1.71429"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    )
}

export function IconePrazoGarantido(props: SVGProps<SVGSVGElement>) {
    return (
        <svg {...defaultSvg} {...props}>
            <path d="M8.93946 5.61069C13.021 3.92009 17.7003 5.85835 19.3909 9.93991C21.0815 14.0215 19.1432 18.7007 15.0617 20.3913C10.9801 22.0819 6.30085 20.1437 4.61024 16.0621C2.91964 11.9806 4.8579 7.3013 8.93946 5.61069" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M3.44995 5.81004L6.44995 3.29004" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M20.5601 5.8198L17.5601 3.2998" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M11.75 9.43213V13.5671L15 15.5491" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    )
}

export function IconeInvestigacaoIndependente(props: SVGProps<SVGSVGElement>) {
    return (
        <svg width="19" height="19" viewBox="0 0 19 19" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <path d="M12.281 6.59177C12.281 6.38477 12.113 6.21777 11.906 6.21777C11.699 6.21877 11.531 6.38677 11.531 6.59377C11.531 6.80077 11.699 6.96877 11.906 6.96777C12.113 6.96777 12.281 6.79977 12.281 6.59277" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path fillRule="evenodd" clipRule="evenodd" d="M9.749 12.0347L8.719 13.0668H6.887V14.5358H5.422V16.3717L4.048 17.7498H0.75V14.4447L6.473 8.70875C5.667 6.61475 6.099 4.15275 7.784 2.46375C10.064 0.17875 13.761 0.17875 16.041 2.46375C18.321 4.74875 18.321 8.45375 16.041 10.7397C14.339 12.4437 11.851 12.8737 9.749 12.0347Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    )
}

export function IconeCadeado(props: SVGProps<SVGSVGElement>) {
    return (
        <svg width="25" height="25" viewBox="0 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <path fillRule="evenodd" clipRule="evenodd" d="M17.007 21.009H7.00279C5.89776 21.009 5.00195 20.1132 5.00195 19.0081V12.0052C5.00195 10.9002 5.89776 10.0044 7.00279 10.0044H17.007C18.112 10.0044 19.0078 10.9002 19.0078 12.0052V19.0081C19.0078 20.1132 18.112 21.009 17.007 21.009Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M14.0057 14.417L11.6948 16.727L10.3042 15.3414" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M8.00342 10.0044V7.00313V7.00313C8.00342 4.79307 9.79503 3.00146 12.0051 3.00146V3.00146C14.2151 3.00146 16.0068 4.79307 16.0068 7.00313V7.00313V10.0044" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    )
}

export function IconeEmail(props: SVGProps<SVGSVGElement>) {
    return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <path d="M17 12.9476V11C17 10.4477 16.5523 10 16 10H8C7.44772 10 7 10.4477 7 11V12.9497" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M3 10L10.2 15.4C11.2667 16.2 12.7333 16.2 13.8 15.4L21 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path fillRule="evenodd" clipRule="evenodd" d="M20.216 8.513L13.824 3.61815C12.7477 2.79395 11.2524 2.79395 10.1761 3.61815L3.784 8.513C3.2898 8.89146 2.99999 9.47844 3 10.1009V18C3 19.6569 4.34315 21 6 21H18C19.6569 21 21 19.6569 21 18V10.1009C21 9.47841 20.7102 8.89145 20.216 8.513Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    )
}

export function IconeCheckCertificadoCinza(props: SVGProps<SVGSVGElement>) {
    return (
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <path
                d="M3.12412 8.38845C3.07228 5.45989 5.45983 3.07233 8.38841 3.12418C9.81363 3.14935 11.1872 2.5844 12.183 1.56427C14.217 -0.519416 17.5702 -0.522269 19.6047 1.56079L19.666 1.62355C20.6657 2.64691 22.0398 3.22005 23.4703 3.21124C26.4131 3.19326 28.8068 5.58689 28.7887 8.52972C28.7799 9.96015 29.353 11.3344 30.3764 12.3339L30.4392 12.3952C32.5223 14.4299 32.5194 17.7829 30.4357 19.817C29.4157 20.8128 28.8506 22.1863 28.8758 23.6116C28.9276 26.5401 26.5402 28.9276 23.6116 28.8758C22.1863 28.8506 20.8128 29.4157 19.8169 30.4357C17.7829 32.5194 14.4299 32.5223 12.3952 30.4392L12.3339 30.3764C11.3343 29.353 9.96023 28.7799 8.52968 28.7887C5.58696 28.8067 3.1932 26.4131 3.21119 23.4704C3.21999 22.0398 2.64686 20.6656 1.62349 19.666L1.56074 19.6048C-0.522331 17.5702 -0.519356 14.2171 1.56433 12.183C2.58435 11.1872 3.1493 9.81367 3.12412 8.38845Z"
                fill="#DDDDDD"
            />
            <path
                d="M20.0001 12.5714L14.1073 18.4643L11.4287 15.7857"
                stroke="white"
                strokeWidth="1.71429"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    )
}