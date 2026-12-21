import { Download, ExternalLink } from 'lucide-react'
import { pictureStyles, userStyles, type UserStyle } from '../../camera/pictureStyles'
import { useLocale } from '../shared'

export function PictureStyleFiles({ slot }: { slot?: UserStyle }) {
  const { t, lang } = useLocale()
  return (
    <section className="style-files">
      <h3>{t('带到 EOS R8 上拍', 'Take these styles to the EOS R8')}</h3>
      <p>
        {t(
          '模拟器已预装。真机先保存原文件，再用 USB 连接电脑。打开 EOS Utility → 相机设置 → 注册照片风格文件，选相应的用户定义位置写入。保留原有风格的源文件，避免覆盖后无法复原。',
          'The simulator is ready. Save the files and connect your camera via USB. In EOS Utility choose Camera settings → Register Picture Style File. Select the matching User Def. slot. Keep a copy of any existing style before replacing it.',
        )}
      </p>
      <div className="profile-list">
        {(slot ? [slot] : userStyles).map((key) => {
          const profile = pictureStyles[key]
          return (
            <div key={key}>
              <b>{profile.label[lang]}</b>
              <a href={'./styles/' + profile.file} download={profile.file}>
                <Download size={15} />
                {profile.file}
              </a>
              <a href={profile.source} target="_blank" rel="noreferrer">
                FilmTone <ExternalLink size={13} />
              </a>
            </div>
          )
        })}
      </div>
      <p>
        {t(
          '切到静态照片，选择 Av 和 JPEG，再到「照片风格」选择已注册的位置。这里按作者公开的六轴参数与明暗曲线近似显示，色彩以实机为准。',
          'For stills, choose Av and JPEG, then select the registered slot under Picture Style. Preview uses the published six-axis controls and tone curves. Judge colour on the camera.',
        )}
      </p>
      <a
        href={'https://cam.start.canon/' + lang + '/S003/manual/html/UG-02_CameraSetting_0020.html'}
        target="_blank"
        rel="noreferrer"
      >
        {t('佳能官方注册步骤', 'Canon registration instructions')} <ExternalLink size={13} />
      </a>
    </section>
  )
}
