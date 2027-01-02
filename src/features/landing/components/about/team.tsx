import frame1 from '@/assets/frame 1.svg';
import frame2 from '@/assets/frame 2.svg';
import frame3 from '@/assets/frame 3.svg';
import frame4 from '@/assets/frame 4.svg';
import frame5 from '@/assets/frame 5.svg';
import frame6 from '@/assets/frame 6.svg';
const teamMembers = [
  {
    name: 'Tunde Adebayo',
    role: '[Job title]',
    image: frame1,
  },
  {
    name: 'Bimbo Dayo',
    role: '[Job title]',
    image: frame2,
  },
  {
    name: 'Lilian Mary',
    role: '[Job title]',
    image: frame3,
  },
  {
    name: 'Moses Segun',
    role: '[Job title]',
    image: frame4,
  },
  {
    name: 'Jacob Michael',
    role: '[Job title]',
    image: frame5,
  },
  {
    name: 'Anaka Eze',
    role: '[Job title]',
    image: frame6,
  },
];

const Team = () => {
  return (
    <section className="bg-white px-6 py-16 md:px-10 lg:py-20">
      <div className="mx-auto max-w-5xl">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-bold tracking-tight font-dm-sans text-[#17251E] md:text-3xl">
            The people behind Ojahub
          </h2>

          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed font-dm-sans text-gray-600">
            A small team of people working together to make business easier for
            Nigerian traders.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-3">
          {teamMembers.map((member) => (
            <div key={member.name}>
              <img
                src={member.image}
                alt={member.name}
                className="aspect-[3/2] w-full rounded-lg object-cover"
              />

              <h3 className="mt-3 text-sm font-semibold text-[#17251E]">
                {member.name}
              </h3>

              <p className="mt-1 text-xs text-gray-500">{member.role}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Team;
