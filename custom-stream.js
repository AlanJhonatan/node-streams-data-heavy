import { Readable } from 'stream'

class CustomStream extends Readable {
    #count = 0

    constructor({ watermark }) {
        super({
            highWaterMark: watermark,
        })
    }

    _read(size) {
        setTimeout(() => {
            const id = this.#count++
            this.push(':)')
            
            // console.log(new Error().stack)

            if (id === 5) { this.push(null) }
        }, 500)
    }
}

const stream = new CustomStream({ watermark: 1 });

stream.on("readable", () => {
    console.count('>> read start');
    
    let chunk;
    while ((chunk = stream.read()) !== null) {
        console.log(chunk.toString())
    }

    console.count('>> read end');
})

// a-zA-Z0-9 => 1 byte => 65536 chars
// á à â => 2 bytes => 65536/2 chars
// 👋😒 => 4 bytes => 65536/4 chars

// stream.on("data", (chunk) => {
//     console.log("chunk", chunk.toString())
// })

// stream.on('readable', () => {
//     console.log('>> readable start')

//     let buffer = []
//     for(const chunk of (stream.read() || "")) {
//         buffer.push(chunk)
//     }

//     console.log('bff', Buffer.from(buffer).toString())

//     console.log('>> readable end')
// })

// for await (const chunk of stream) {
//     console.log(">> stream start")
//     console.log('chunk', chunk.toString())
//     console.log(">> stream end")
// }
