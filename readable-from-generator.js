import { Readable } from 'stream'
import { setTimeout as sleep } from 'timers/promises'

async function * generate() {
    yield 'hello'
    await sleep(1000)
    yield ' world'
    await sleep(1000)
    yield '!\n'
}

for await (let chunk of Readable.from(generate())) {
    process.stdout.write(chunk)
}
