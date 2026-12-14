"use client";

/**
 * FAQ Section Component
 * 
 * Interactive FAQ section supporting:
 * - Category tab filtering on the left with active highlight & smooth hover transitions
 * - Dynamic Accordion displaying category-specific questions & answers
 * - Clean remount on category change via key={activeCategoryIndex}
 * - Direct consultation CTA banner with question illustration
 * - Configurable defaultOpenIndex and center variant for single-column layouts
 */

import React, { useState } from 'react'
import QuestionBanner from './assets/question-banner.svg';
import Image from 'next/image';
import { Button } from '../../ui/button';
import { GoArrowUpRight } from "react-icons/go";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/app/[locale]/components/ui/accordion";
import { cn } from '@/lib/utils';
import {
    FaqDataProps
} from './types';
import { Link } from '@/lib/i18n/routing';

const Faq = ({
    data,
    shapes,
    className,
}: {
    shapes?: React.ReactNode
    data: FaqDataProps
    className?: string
}) => {
    // Track selected category
    const [activeCategoryIndex, setActiveCategoryIndex] = useState(0) 
    const hasMultipleCategories = data.categories.length > 1;
    const activeCategory = data.categories[activeCategoryIndex] || data.categories[0];
    
    return (
    <section className={cn('pt-[60px] pb-[60px] lg:pt-[100px] lg:pb-[100px] relative space-y-[20px] lg:space-y-[50px] z-[1] overflow-hidden', className)}>
        <div className={cn('container !max-w-[1368px]', data.variant === 'center' && '!max-w-[920px]')}>
            <div className={`${data.variant === 'center' || data.variant === 'double' ? 'space-y-[32px] lg:space-y-[40px]' : 'grid grid-cols-1 gap-[20px] lg:grid-cols-[390px_1fr] lg:gap-[60px]'}`}>
                <div className="space-y-[16px]">
                    <div className={cn('', data.variant === 'center' || data.variant === 'double' ? 'text-left lg:text-center' : '')}>
                    { data.title && (
                        <h3 className={cn(
                            'font-bold font-dm-sans tracking-[-0.02em] text-navy',
                            data.variant === 'center' 
                                ? 'text-[26px] leading-[1.25] sm:text-[40px] lg:text-[46px] lg:leading-[1.18]' 
                                : 'text-[26px] leading-[1.25] sm:text-subtitle-2 lg:text-[45px] lg:leading-[54px]'
                        )}>
                            {data.title}
                        </h3>
                    )}
                    {data.info && <p className='text-body-small lg:text-heading-2 font-normal text-secondary mt-3'>{data.info}</p>}
                    </div>

                    {hasMultipleCategories && (
                    <div className="space-y-[6px]">
                        {data.categories.map((category, index) => (
                        <button
                            key={index}
                            type="button"
                            onClick={() => setActiveCategoryIndex(index)}
                            className={cn(
                                "w-full text-left rounded-[8px] py-[16px] px-[20px] border-b border-solid border-blue flex items-center gap-[10px] text-body-base lg:text-heading-2 font-semibold font-dm-sans transition-all duration-200 cursor-pointer",
                                activeCategoryIndex === index
                                    ? "bg-blue text-white shadow-sm"
                                    : "bg-white text-[#777777] hover:bg-blue/5 hover:translate-x-1"
                            )}
                        >
                            <span>{category.name}</span>
                            <div className={cn("ms-auto transition-transform duration-200", activeCategoryIndex === index && "translate-x-1")}>
                            <svg width="27" height="14" viewBox="0 0 27 14" fill="none" xmlns="http://www.w3.org/2000/svg" >
                                <path d="M0.599609 6.60156H25.5996M25.5996 6.60156L19.5996 0.601562M25.5996 6.60156L19.5996 12.6016" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            </div>
                        </button>
                        ))}
                    </div>
                    )}
                </div>
                <div className="space-y-[40px] lg:space-y-[50px]">
                    <div>
                    <Accordion
                        key={activeCategoryIndex}
                        type="single"
                        collapsible
                        className={cn('w-full space-y-[12px] sm:space-y-[14px]', data.variant === 'double' && 'md:columns-2')}
                        defaultValue={data.defaultOpenIndex ? `item-${data.defaultOpenIndex}` : "item-1"}
                    >
                    {activeCategory?.items?.map((item, index) => (
                        <AccordionItem
                            key={`faq-${activeCategoryIndex}-${index}`}
                            value={`item-${index + 1}`}
                            className={cn(
                                'group overflow-hidden !border border-solid !border-[#CECECE] p-[16px] sm:p-[20px] lg:p-[24px] !rounded-[10px] lg:!rounded-[14px] bg-white transition-all duration-200',
                                data.variant === 'center' || data.variant === 'double' 
                                    ? 'data-[state=open]:bg-[linear-gradient(273.04deg,_#C7B0FE_-83.65%,_#305CD8_97.64%)] data-[state=open]:text-white data-[state=open]:!border-transparent shadow-[0_2px_10px_rgba(0,0,0,0.03)]' 
                                    : 'data-[state=open]:bg-navy data-[state=open]:text-navy-foreground data-[state=open]:!border-transparent'
                            )}
                            >
                            <AccordionTrigger 
                                className="hover:no-underline font-dm-sans text-[15px] sm:text-[18px] lg:text-[19px] p-0 font-bold tracking-tight text-navy group-data-[state=open]:text-white"
                                customIcon={ <> 
                                    {data.variant === 'center' || data.variant === 'double' ? 
                                        <>
                                            <svg className='group-data-[state=open]:hidden text-[#495162]' width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M10.0003 4.16797V15.8346M4.16699 10.0013H15.8337" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            </svg>
                                            <svg className='hidden group-data-[state=open]:block text-white' width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M4.16699 10H15.8337" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            </svg>
                                        </>
                                        :
                                        <>
                                            <svg className='h-[30px] lg:h-[35px] w-[30px] lg:w-[35px] min-w-[30px] lg:min-w-[35px] group-data-[state=open]:hidden' width="35" height="35" viewBox="0 0 35 35" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <rect width="35" height="35" rx="17.5" fill="#305CD8"/>
                                                <path d="M17.5 10.5V24.5" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                                                <path d="M10.5 17.5H24.5" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                                            </svg>

                                            <svg className="h-[30px] lg:h-[35px] w-[30px] lg:w-[35px] min-w-[30px] lg:min-w-[35px] hidden group-data-[state=open]:block" width="35" height="35" viewBox="0 0 35 35" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <rect width="35" height="35" rx="17.5" fill="#EAD53F"/>
                                                <path d="M10.5 17.5H24.5" stroke="#092856" strokeWidth="2" strokeLinecap="round"/>
                                            </svg>
                                        </> 
                                    }
                                </> }
                            >
                                <div className="flex items-center gap-3">
                                {data.variant !== "center" && data.variant !== "double" && (
                                    <strong className="w-[30px] lg:w-[40px] min-w-[30px] lg:min-w-[40px] text-heading-1 font-bold text-[#969696] group-data-[state=open]:text-white">
                                        {String(index + 1).padStart(2, "0")}.
                                    </strong>
                                )}
                                <span className="text-left font-semibold">{item.title}</span>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className={cn("pe-[25px] sm:pe-[35px] pt-[14px] pb-[4px]", data.variant !== "center" && data.variant !== "double" && "ps-[42px] lg:ps-[52px]")}>
                                <p className="text-[14px] sm:text-[15px] lg:text-[18px] font-normal font-manrope leading-[27px] text-[#495162] group-data-[state=open]:text-white/90">
                                    {item.content}
                                </p>
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                    </Accordion>
                    </div>
                    {data.question && (
                        <div className='bg-[#EEF2F9] -mx-4 sm:-mx-6 lg:mx-0 rounded-none lg:rounded-[16px] py-[60px] lg:py-[45px] px-[20px] sm:px-[35px] lg:px-[45px] text-center lg:text-left flex flex-col-reverse lg:flex-row justify-between items-center gap-[51px] lg:gap-[30px]'>
                            <div>
                                {data.question.title && (
                                    <h4 className='text-[24px] leading-[32px] sm:text-[32px] lg:text-[36px] lg:leading-[1.2] font-bold text-navy font-dm-sans mb-[22px] lg:mb-[32px] tracking-[-0.02em]'>
                                        {data.question.title}
                                    </h4>
                                )}
                                {data.question.button_url && (
                                    <Button variant={'default'} className='bg-purple text-purple-foreground hover:bg-purple/90 hover:text-purple-foreground rounded-full h-[48px] px-[24px] py-[12px] gap-[5px] lg:h-auto lg:px-7 lg:py-3.5 font-dm-sans font-medium text-[14px] leading-[24px] lg:text-[15px]' asChild>
                                        <Link href={data.question.button_url}>
                                            <span>{data.question.button_label}</span>
                                            <GoArrowUpRight className='!w-[20px] !h-[20px]'/>
                                        </Link>
                                    </Button>
                                )}
                            </div>
                            <div className="flex justify-center items-end self-center lg:self-auto">
                                <Image 
                                    className='w-[220px] sm:w-[240px] lg:w-[280px] h-auto block' 
                                    src={QuestionBanner.src} 
                                    width={QuestionBanner.width} 
                                    height={QuestionBanner.height} 
                                    alt="Question Banner" 
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>

        {data.description && (
            <div className="container !max-w-[1368px]">
                <div className="relative pt-[30px] border-t border-dashed border-[#BEC8E5]">
                    <div className="relative p-[1px] rounded-[16px] bg-[#305CD8] before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:z-[1] before:h-[82%] before:rounded-t-[16px] before:bg-gradient-to-b before:from-white before:via-white/90 before:to-transparent">
                        <div className="pt-[10px] px-[20px] pb-[24px] lg:pt-0 lg:px-[50px] lg:pb-[50px] rounded-[15px] bg-white">
                            <p className="relative z-[2] text-[#495162] text-[16px] leading-[26px] lg:text-[24px] lg:leading-[32px] font-dm-sans font-normal">
                                {data.description}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        )}
        { shapes && shapes }
    </section>
  )
}

export default Faq;
