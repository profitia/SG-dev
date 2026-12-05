'use strict'

let boundReader

exports.bindReader = function bindReader(reader) {
  if (boundReader) throw new Error('TASK_SDK_RUNTIME_READER_ALREADY_BOUND')
  boundReader = Object.freeze(reader)
}

exports.sdkSourceContext = (...args) => boundReader.sdkSourceContext(...args)
exports.currentSdkSourceContext = () => boundReader.currentSdkSourceContext()

Object.freeze(module.exports)
