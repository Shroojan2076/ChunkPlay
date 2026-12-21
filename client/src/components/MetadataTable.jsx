export default function MetadataTable(props) {
    return (
        <table>
          <tbody>
            <tr>
              <td>Duration</td>
              <td>{result.duration}</td>
            </tr>
            <tr>
              <td>Available Audio Languages</td>
              <td>
              {result.audioTracks.map((audio) => (
                <span key={audio.index}>{audio.language} </span>
              ))}
              </td>
            </tr>
            <tr>
              <td>Available Audio Languages</td>
              <td>
              {result.subtitleTracks.map((subtitle) => (
                <span key={subtitle.index}>{subtitle.language} </span>
              ))}
              </td>
            </tr>
          </tbody>
        </table>
    )
}