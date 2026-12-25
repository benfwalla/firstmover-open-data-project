import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="space-y-6">
          <h1 className="text-xl font-medium text-center">open.firstmovernyc.com is a place to make cool stuff for NYC apartment hunters.</h1>
          <ul className="space-y-4">
            <li className="flex items-start">
              <span className="text-[#0171E5] mr-2">•</span>
              <a
                href="https://firstmovernyc.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0171E5] hover:underline"
              >
                firstmovernyc.com
              </a>
            </li>
            <li className="flex items-start">
              <span className="text-[#0171E5] mr-2">•</span>
              <Link
                href="/map"
                className="text-[#0171E5] hover:underline"
              >
                Open House Map
              </Link>
            </li>
            <li className="flex items-start">
              <span className="text-[#0171E5] mr-2">•</span>
              <Link
                href="/realtime-map"
                className="text-[#0171E5] hover:underline"
              >
                Real Time Map
              </Link>
            </li>
            <li className="flex items-start">
              <span className="text-[#0171E5] mr-2">•</span>
              <a
                href="/privacy.html"
                className="text-[#0171E5] hover:underline"
              >
                Privacy Policy
              </a>
            </li>
          </ul>
        </div>
      </div>

    </div>
  );
}
