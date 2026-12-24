'use strict'
const path = require('node:path')
const assert = require('node:assert/strict')
const {spawnSync} = require('node:child_process')

const ffmpeg = process.env.PACT_FFMPEG || path.join(__dirname,'menu-tools/package/ffmpeg.exe')

function run(args) {
 const result = spawnSync(ffmpeg, ['-hide_banner','-loglevel','error',...args], {maxBuffer:40*1024*1024})
 if (result.error) throw result.error
 if (result.status !== 0) throw Error(result.stderr.toString('utf8'))
 return result.stdout
}

function encodeDds(source, width, height) {
 const filter = `scale=${width}:${height}:force_original_aspect_ratio=decrease:flags=lanczos,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2`
 const pixels = run(['-i',source,'-vf',filter,'-frames:v','1','-pix_fmt','bgra','-f','rawvideo','pipe:1'])
 assert.equal(pixels.length,width*height*4)
 const header = Buffer.alloc(128)
 header.write('DDS ')
 for (const [offset,value] of [
  [4,124],[8,0x100f],[12,height],[16,width],[20,width*4],
  [76,32],[80,0x41],[88,32],[92,0x00ff0000],[96,0x0000ff00],[100,0x000000ff],[104,0xff000000],
  [108,0x1000]
 ]) header.writeUInt32LE(value,offset)
 return Buffer.concat([header,pixels])
}

module.exports = {encodeDds, run}
