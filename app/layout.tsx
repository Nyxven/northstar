import type {Metadata} from 'next';
export const metadata:Metadata={title:'Northstar — College & Study Hub',description:'Your workspace for college applications, scholarships, deadlines, and studying.',icons:{icon:'/northstar.svg',shortcut:'/northstar.svg',apple:'/northstar.svg'}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body style={{margin:0}}>{children}</body></html>}
