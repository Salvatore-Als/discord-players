import axios from "axios";
import { XMLParser } from "fast-xml-parser";

export interface PlayerInfo {
    id: string;
    name: string;
    uptime: number;
    isUsed: 'true' | 'false';
}

export interface XMLContent {
    game: string;
    version: string;
    mapOverviewFilename: string;
    mapSize: number;
    mapName: string;
    name: string;
    Slots: {
        Player: PlayerInfo[];
    };
}

export class XmlProvider {
    private xmlUrl: string;

    constructor(xmlUrl: string) {
        this.xmlUrl = xmlUrl;
    }

    public async fetchPlayers(): Promise<PlayerInfo[]> {
        const content: XMLContent = await this.getXmlContent();
        const playersXml: PlayerInfo[] = content?.Slots?.Player;

        if (!playersXml) {
            return [];
        }

        return playersXml
            .filter((p: PlayerInfo) => p.isUsed === 'true')
            .map((p: PlayerInfo) => ({
                id: p.id,
                name: p['#text'],
                uptime: p.uptime,
                isUsed: p.isUsed,
            }));
    }

    public async getServerInformations(): Promise<{ name: string, version: string, mapName: string }> {
        const content: XMLContent = await this.getXmlContent();

        return {
            name: content?.name,
            version: content?.version,
            mapName: content?.mapName,
        };
    }

    private async getXmlContent(): Promise<XMLContent> {
        const response = await axios.get(this.xmlUrl, {
            responseType: "text",
            timeout: 5000,
            headers: {
                "Accept": "application/xml, text/xml",
            },
        });

        const parser = new XMLParser({
            ignoreAttributes: false,
            attributeNamePrefix: "",
        });

        return parser.parse(response.data)?.Server;
    }
}