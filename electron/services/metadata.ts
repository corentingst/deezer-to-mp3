import * as NodeID3 from 'node-id3'

export function writeMetadata(filePath: string, title: string, artist: string): void {
  NodeID3.update({ title, artist }, filePath)
}
