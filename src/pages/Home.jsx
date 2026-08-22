import React from "react";
import SiteNav from "@/components/coderoom/SiteNav";
import RoomGateway from "@/components/coderoom/RoomGateway";
import FlowDemo from "@/components/coderoom/FlowDemo";
import Capabilities from "@/components/coderoom/Capabilities";
import Narrative from "@/components/coderoom/Narrative";
import TechTrust from "@/components/coderoom/TechTrust";
import FooterGateway from "@/components/coderoom/FooterGateway";

const HERO_IMAGE = "https://media.base44.com/images/public/6a8938bdaf5771b7a815d488/afcdcad2a_generated_image.png";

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