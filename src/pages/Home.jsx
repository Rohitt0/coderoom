import React from "react";
import SiteNav from "@/components/coderoom/SiteNav";
import RoomGateway from "@/components/coderoom/RoomGateway";
import FlowDemo from "@/components/coderoom/FlowDemo";
import Capabilities from "@/components/coderoom/Capabilities";
import Narrative from "@/components/coderoom/Narrative";
import TechTrust from "@/components/coderoom/TechTrust";
import FooterGateway from "@/components/coderoom/FooterGateway";

const HERO_IMAGE = "https://i.ibb.co/bggJsxcs/Nova-04-1.jpg";

export default function Home() {
  return (
    <div className="relative bg-background text-foreground">
      <SiteNav />
      <main>
        <RoomGateway heroImage={HERO_IMAGE} />
        <FlowDemo />
        <Capabilities />
        <Narrative />
        <TechTrust />
        <FooterGateway />
      </main>
    </div>
  );
}